import { Inject, Injectable } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';
import { randomUUID } from 'crypto';
import { ConflictException, NotFoundException } from 'src/common/exceptions';
import { ErrorCodes } from 'src/common/constants/error-codes';
import { Currency } from 'src/common/enums/currency.enum';
import { TransactionType } from 'src/common/enums/transaction-type.enum';
import { TransactionStatus } from 'src/common/enums/transaction-status.enum';
import { WalletStatus } from 'src/common/enums/wallet-status.enum';
import { AccountType } from 'src/common/enums/account-type.enum';
import { AccountOwnerType } from 'src/common/enums/account-owner-type.enum';
import { AccountStatus } from 'src/common/enums/account-status.enum';
import { WalletEntity } from '../entities/wallet.entity';
import { TransactionEntity } from 'src/contexts/finance/infrastructure/persistence/transactions/entities/transaction.entity';
import { AccountEntity } from 'src/contexts/finance/infrastructure/persistence/accounts/entities/account.entity';
import { AccountBalanceEntity } from 'src/contexts/finance/infrastructure/persistence/accounts/entities/account-balance.entity';
import { type IWalletRepository } from '../repositories/wallet.repository.interface';
import { type ITransactionRepository } from 'src/contexts/finance/infrastructure/persistence/transactions/repositories/transaction.repository.interface';
import { BalanceCalculator } from 'src/contexts/finance/domain/wallets/balance-calculator.domain';
import { WalletDomain } from 'src/contexts/finance/domain/wallets/wallet.domain';
import { FxService } from 'src/contexts/finance/infrastructure/persistence/fx/services/fx.service';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Injectable()
export class WalletsService {
  constructor(
    @Inject(ProviderTokens.IWalletRepository)
    private readonly walletRepo: IWalletRepository,
    @Inject(ProviderTokens.ITransactionRepository)
    private readonly transactionRepo: ITransactionRepository,
    private readonly fxService: FxService,
    private readonly dataSource: DataSource,
  ) {}

  private generateTransactionReference(): string {
    return `TX-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
  }

  private buildWalletAccountCode(walletId: string, currency: Currency): string {
    const compactWalletId = walletId
      .replace(/-/g, '')
      .slice(0, 12)
      .toUpperCase();
    return `WALLET-${currency}-${compactWalletId}`;
  }

  private async getWalletOrThrow(
    userId: string,
    queryRunner?: QueryRunner,
  ): Promise<WalletEntity> {
    const wallet = await this.walletRepo.findByUserId(userId, queryRunner);
    if (!wallet) {
      throw new NotFoundException(
        ErrorCodes.WALLET_NOT_FOUND,
        'Wallet not found',
      );
    }

    return wallet;
  }

  private async getOrCreateCurrencyAccount(
    wallet: WalletEntity,
    currency: Currency,
    queryRunner?: QueryRunner,
  ): Promise<AccountEntity> {
    const manager = queryRunner?.manager ?? this.dataSource.manager;

    let account = await manager.findOne(AccountEntity, {
      where: {
        walletId: wallet.id,
        currency,
        type: AccountType.WALLET,
      },
      relations: ['balance'],
    });

    if (!account) {
      account = manager.create(AccountEntity, {
        walletId: wallet.id,
        ownerId: wallet.userId,
        ownerType: AccountOwnerType.USER,
        currency,
        type: AccountType.WALLET,
        status: AccountStatus.ACTIVE,
        accountCode: this.buildWalletAccountCode(wallet.id, currency),
      });

      account = await manager.save(AccountEntity, account);
    }

    if (!account.balance) {
      const balance = manager.create(AccountBalanceEntity, {
        accountId: account.id,
        available: '0',
        locked: '0',
      });

      account.balance = await manager.save(AccountBalanceEntity, balance);
    }

    return account;
  }

  private async lockAccountBalance(
    balanceId: string,
    queryRunner: QueryRunner,
  ): Promise<void> {
    await queryRunner.manager.query(
      `SELECT 1 FROM account_balances WHERE id = $1 FOR UPDATE`,
      [balanceId],
    );
  }

  async getMyWallet(userId: string): Promise<WalletEntity> {
    return this.getWalletOrThrow(userId);
  }

  async getBalanceReadOnly(userId: string, currency: Currency) {
    const wallet = await this.getWalletOrThrow(userId);
    const account = await this.getOrCreateCurrencyAccount(wallet, currency);

    return {
      walletId: wallet.id,
      accountId: account.id,
      currency,
      balance: account.balance.available,
      lockedBalance: account.balance.locked,
    };
  }

  async getBalance(
    userId: string,
    currency: Currency,
    queryRunner: QueryRunner,
  ) {
    const wallet = await this.getWalletOrThrow(userId, queryRunner);
    const account = await this.getOrCreateCurrencyAccount(
      wallet,
      currency,
      queryRunner,
    );

    return { wallet, account, balance: account.balance };
  }

  // Wallet remains a container. Accounts hold balances.
  async createWalletForUser(userId: string): Promise<WalletEntity> {
    const existing = await this.walletRepo.findByUserId(userId);
    if (existing) return existing;

    const wallet = await this.walletRepo.save({
      userId,
      status: WalletStatus.ACTIVE,
    } as WalletEntity);

    await this.getOrCreateCurrencyAccount(wallet, Currency.NGN);
    return wallet;
  }

  async fundWallet(
    userId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ): Promise<TransactionEntity> {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      const existingTx = await this.transactionRepo.findByIdempotencyKey(
        userId,
        idempotencyKey,
        qr,
      );
      if (existingTx) return existingTx;

      const { wallet, balance } = await this.getBalance(userId, currency, qr);
      new WalletDomain(wallet.id, wallet.userId, wallet.status).ensureActive();

      await this.lockAccountBalance(balance.id, qr);
      balance.available = BalanceCalculator.credit(balance.available, amount);
      await qr.manager.save(AccountBalanceEntity, balance);

      const tx = await this.transactionRepo.save(
        {
          reference: this.generateTransactionReference(),
          walletId: wallet.id,
          userId,
          type: TransactionType.FUND,
          status: TransactionStatus.COMPLETED,
          fromCurrency: currency,
          toCurrency: currency,
          fromAmount: amount,
          toAmount: amount,
          rate: '1',
          fee: '0',
          idempotencyKey,
          completedAt: new Date(),
        },
        qr,
      );

      await qr.commitTransaction();
      return tx;
    } catch (error) {
      await qr.rollbackTransaction();
      throw error;
    } finally {
      await qr.release();
    }
  }

  async withdrawWallet(
    userId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ): Promise<TransactionEntity> {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      const existingTx = await this.transactionRepo.findByIdempotencyKey(
        userId,
        idempotencyKey,
        qr,
      );
      if (existingTx) return existingTx;

      const { wallet, balance } = await this.getBalance(userId, currency, qr);
      new WalletDomain(wallet.id, wallet.userId, wallet.status).ensureActive();

      if (!BalanceCalculator.canDebit(balance.available, amount)) {
        throw new ConflictException(
          ErrorCodes.WALLET_INSUFFICIENT_BALANCE,
          'Insufficient funds',
        );
      }

      await this.lockAccountBalance(balance.id, qr);
      balance.available = BalanceCalculator.debit(balance.available, amount);
      await qr.manager.save(AccountBalanceEntity, balance);

      const tx = await this.transactionRepo.save(
        {
          reference: this.generateTransactionReference(),
          walletId: wallet.id,
          userId,
          type: TransactionType.WITHDRAW,
          status: TransactionStatus.COMPLETED,
          fromCurrency: currency,
          toCurrency: currency,
          fromAmount: amount,
          toAmount: amount,
          rate: '1',
          fee: '0',
          idempotencyKey,
          completedAt: new Date(),
        },
        qr,
      );

      await qr.commitTransaction();
      return tx;
    } catch (error) {
      await qr.rollbackTransaction();
      throw error;
    } finally {
      await qr.release();
    }
  }

  async trade(
    userId: string,
    from: Currency,
    to: Currency,
    amount: string,
    idempotencyKey: string,
  ): Promise<TransactionEntity> {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      const existingTx = await this.transactionRepo.findByIdempotencyKey(
        userId,
        idempotencyKey,
        qr,
      );
      if (existingTx) return existingTx;

      const { wallet, balance: fromBalance } = await this.getBalance(
        userId,
        from,
        qr,
      );
      const { balance: toBalance } = await this.getBalance(userId, to, qr);

      new WalletDomain(wallet.id, wallet.userId, wallet.status).ensureActive();

      if (!BalanceCalculator.canDebit(fromBalance.available, amount)) {
        throw new ConflictException(
          ErrorCodes.WALLET_INSUFFICIENT_BALANCE,
          'Insufficient funds',
        );
      }

      const [first, second] =
        fromBalance.id < toBalance.id
          ? [fromBalance, toBalance]
          : [toBalance, fromBalance];
      await this.lockAccountBalance(first.id, qr);
      await this.lockAccountBalance(second.id, qr);

      const { rate } = await this.fxService.getRate(from, to);
      const converted = BalanceCalculator.multiply(amount, rate);

      fromBalance.available = BalanceCalculator.debit(
        fromBalance.available,
        amount,
      );
      toBalance.available = BalanceCalculator.credit(
        toBalance.available,
        converted,
      );

      await qr.manager.save(AccountBalanceEntity, fromBalance);
      await qr.manager.save(AccountBalanceEntity, toBalance);

      const tx = await this.transactionRepo.save(
        {
          reference: this.generateTransactionReference(),
          walletId: wallet.id,
          userId,
          type: TransactionType.TRADE,
          status: TransactionStatus.COMPLETED,
          fromCurrency: from,
          toCurrency: to,
          fromAmount: amount,
          toAmount: converted,
          rate,
          fee: '0',
          idempotencyKey,
          completedAt: new Date(),
        },
        qr,
      );

      await qr.commitTransaction();
      return tx;
    } catch (error) {
      await qr.rollbackTransaction();
      throw error;
    } finally {
      await qr.release();
    }
  }

  async transfer(
    senderUserId: string,
    receiverUserId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ): Promise<TransactionEntity> {
    if (senderUserId === receiverUserId) {
      throw new ConflictException(
        ErrorCodes.WALLET_TRANSFER_SELF,
        'Cannot transfer to self',
      );
    }

    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      const existingTx = await this.transactionRepo.findByIdempotencyKey(
        senderUserId,
        `${idempotencyKey}_OUT`,
        qr,
      );
      if (existingTx) return existingTx;

      const { wallet: senderWallet, balance: senderBalance } =
        await this.getBalance(senderUserId, currency, qr);
      const { wallet: receiverWallet, balance: receiverBalance } =
        await this.getBalance(receiverUserId, currency, qr);

      new WalletDomain(
        senderWallet.id,
        senderWallet.userId,
        senderWallet.status,
      ).ensureActive();
      new WalletDomain(
        receiverWallet.id,
        receiverWallet.userId,
        receiverWallet.status,
      ).ensureActive();

      if (!BalanceCalculator.canDebit(senderBalance.available, amount)) {
        throw new ConflictException(
          ErrorCodes.WALLET_INSUFFICIENT_BALANCE,
          'Insufficient funds',
        );
      }

      const [first, second] =
        senderBalance.id < receiverBalance.id
          ? [senderBalance, receiverBalance]
          : [receiverBalance, senderBalance];
      await this.lockAccountBalance(first.id, qr);
      await this.lockAccountBalance(second.id, qr);

      senderBalance.available = BalanceCalculator.debit(
        senderBalance.available,
        amount,
      );
      receiverBalance.available = BalanceCalculator.credit(
        receiverBalance.available,
        amount,
      );

      await qr.manager.save(AccountBalanceEntity, senderBalance);
      await qr.manager.save(AccountBalanceEntity, receiverBalance);

      await this.transactionRepo.save(
        {
          reference: this.generateTransactionReference(),
          walletId: senderWallet.id,
          userId: senderUserId,
          type: TransactionType.TRANSFER,
          status: TransactionStatus.COMPLETED,
          fromCurrency: currency,
          toCurrency: currency,
          fromAmount: amount,
          toAmount: amount,
          rate: '1',
          fee: '0',
          idempotencyKey: `${idempotencyKey}_OUT`,
          metadata: { toUserId: receiverUserId },
          completedAt: new Date(),
        },
        qr,
      );

      const receiverTx = await this.transactionRepo.save(
        {
          reference: this.generateTransactionReference(),
          walletId: receiverWallet.id,
          userId: receiverUserId,
          type: TransactionType.TRANSFER,
          status: TransactionStatus.COMPLETED,
          fromCurrency: currency,
          toCurrency: currency,
          fromAmount: amount,
          toAmount: amount,
          rate: '1',
          fee: '0',
          idempotencyKey: `${idempotencyKey}_IN`,
          metadata: { fromUserId: senderUserId },
          completedAt: new Date(),
        },
        qr,
      );

      await qr.commitTransaction();
      return receiverTx;
    } catch (error) {
      await qr.rollbackTransaction();
      throw error;
    } finally {
      await qr.release();
    }
  }
}
