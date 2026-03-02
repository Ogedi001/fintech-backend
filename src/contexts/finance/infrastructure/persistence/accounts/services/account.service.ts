import { Injectable } from '@nestjs/common';
import { AccountRepository } from '../repositories/account.repository';
import { AccountEntity } from '../entities/account.entity';
import { AccountBalanceEntity } from '../entities/account-balance.entity';
import { Currency } from 'src/common/enums/currency.enum';
import { AccountType } from 'src/common/enums/account-type.enum';
import { LedgerService } from 'src/contexts/finance/infrastructure/persistence/ledger/services/ledger.service';
import { AccountOwnerType } from 'src/common/enums/account-owner-type.enum';
import { AccountStatus } from 'src/common/enums/account-status.enum';

/**
 * Account Service - Multi-currency ledger account management
 *
 * Manages creation, updates, and queries for ledger accounts
 * Each user can have multiple accounts:
 * - WALLET: For user funds (NGN, USD, EUR, etc.)
 * - CLEARING: Intermediate accounts for settlement
 * - FX: For foreign exchange operations
 * - FEE: For collecting transaction fees
 */
@Injectable()
export class AccountService {
  constructor(
    private accountRepository: AccountRepository,
    private ledgerService: LedgerService,
  ) {}

  /**
   * Create a new wallet account for a user
   */
  async createUserAccount(
    walletId: string,
    currency: Currency,
    accountType: AccountType = AccountType.WALLET,
  ): Promise<AccountEntity> {
    const account = await this.accountRepository.create({
      walletId,
      ownerType: AccountOwnerType.USER,
      currency,
      type: accountType,
      status: AccountStatus.ACTIVE,
    });

    // Initialize balance
    await this.accountRepository.initializeBalance(account.id);

    return account;
  }

  /**
   * Get or create system account (for fees, clearing, etc.)
   */
  async ensureSystemAccount(
    currency: Currency,
    type: AccountType,
  ): Promise<AccountEntity> {
    return this.accountRepository.findOrCreateSystemAccount(currency, type);
  }

  /**
   * Get all accounts for a wallet
   */
  async getWalletAccounts(walletId: string): Promise<AccountEntity[]> {
    return this.accountRepository.findWalletAccounts(walletId);
  }

  /**
   * Get specific account by wallet and currency
   */
  async getAccountByWalletAndCurrency(
    walletId: string,
    currency: Currency,
  ): Promise<AccountEntity | null> {
    return this.accountRepository.findByWalletAndCurrency(walletId, currency);
  }

  /**
   * Update account status (freeze, unlock, etc.)
   */
  async updateAccountStatus(
    accountId: string,
    status: 'ACTIVE' | 'LOCKED',
  ): Promise<AccountEntity | null> {
    return this.accountRepository.update(accountId, { status } as any);
  }

  /**
   * Get current balance from ledger
   * This is the source of truth, not the cached balance
   */
  async getBalance(accountId: string): Promise<string> {
    return this.ledgerService.getVerifiedBalance(accountId);
  }

  /**
   * Check if account has sufficient balance
   */
  async hasSufficientBalance(
    accountId: string,
    requiredAmount: string,
  ): Promise<boolean> {
    const balance = await this.getBalance(accountId);
    return parseFloat(balance) >= parseFloat(requiredAmount);
  }

  /**
   * Get account statement
   */
  async getStatement(
    accountId: string,
    startDate: Date,
    endDate: Date,
    page = 1,
    limit = 10,
  ): Promise<{
    entries: any[];
    total: number;
    openingBalance: string;
    closingBalance: string;
  }> {
    const skip = (page - 1) * limit;
    return this.ledgerService.getAccountStatement(
      accountId,
      startDate,
      endDate,
      skip,
      limit,
    );
  }

  /**
   * List user accounts
   */
  async getUserAccounts(userId: string): Promise<AccountEntity[]> {
    return this.accountRepository.getUserAccounts(userId);
  }
}
