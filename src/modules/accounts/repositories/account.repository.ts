import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountEntity } from '../entities/account.entity';
import { AccountBalanceEntity } from '../entities/account-balance.entity';
import { BaseRepository } from 'src/common/base/base.repository';
import { Currency } from 'src/common/enums/currency.enum';
import { AccountType } from 'src/common/enums/account-type.enum';
import { AccountStatus } from 'src/common/enums/account-status.enum';
import { AccountOwnerType } from 'src/common/enums/account-owner-type.enum';

@Injectable()
export class AccountRepository extends BaseRepository<AccountEntity> {
  constructor(
    @InjectRepository(AccountEntity)
    private accountRepository: Repository<AccountEntity>,
  ) {
    super(accountRepository);
  }

  async findByWalletAndCurrency(
    walletId: string,
    currency: Currency,
  ): Promise<AccountEntity | null> {
    return this.findOne({
      where: { walletId, currency } as any,
      relations: ['balance'],
    });
  }

  async findWalletAccounts(walletId: string): Promise<AccountEntity[]> {
    return this.findMany({
      where: { walletId } as any,
      relations: ['balance'],
    });
  }

  async findSystemAccount(
    currency: Currency,
    type: AccountType,
  ): Promise<AccountEntity | null> {
    return this.findOne({
      where: {
        currency,
        type,
        ownerType: AccountOwnerType.SYSTEM,
      } as any,
      relations: ['balance'],
    });
  }

  async findOrCreateSystemAccount(
    currency: Currency,
    type: AccountType,
  ): Promise<AccountEntity> {
    let account = await this.findSystemAccount(currency, type);

    if (!account) {
      account = await this.create({
        ownerType: AccountOwnerType.SYSTEM,
        ownerId: null as any,
        currency,
        type,
        status: AccountStatus.ACTIVE,
      });

      // Create balance entry using proper entity class reference
      const balance = await this.accountRepository.manager
        .getRepository(AccountBalanceEntity)
        .save({
          accountId: account.id,
          available: '0',
          locked: '0',
        } as any);

      account.balance = balance;
    }

    return account;
  }

  async getUserAccounts(userId: string): Promise<AccountEntity[]> {
    return this.findMany({
      where: { ownerId: userId, ownerType: AccountOwnerType.USER } as any,
      relations: ['wallet', 'balance'],
    });
  }

  async initializeBalance(accountId: string): Promise<AccountBalanceEntity> {
    return this.accountRepository.manager
      .getRepository(AccountBalanceEntity)
      .save({
        accountId,
        available: '0',
        locked: '0',
      } as any);
  }
}
