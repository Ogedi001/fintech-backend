import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
  ForbiddenException,
} from '@nestjs/common';
import { LedgerRepository } from '../repositories/ledger.repository';
import { LedgerEntryEntity } from '../entities/ledger-entry.entity';
import { AccountEntity } from 'src/contexts/finance/infrastructure/persistence/accounts/entities/account.entity';
import { TransactionEntity } from 'src/contexts/finance/infrastructure/persistence/transactions/entities/transaction.entity';
import { LedgerDirection } from 'src/common/enums/ledger-direction.enum';
import { EntryType } from 'src/common/enums/entry-type.enum';
import { EntryStatus } from 'src/common/enums/entry-status.enum';
import { Currency } from 'src/common/enums/currency.enum';
import { createHash } from 'crypto';

/**
 * Double-Entry Accounting Service
 *
 * Implements double-entry accounting principles:
 * - Every transaction is recorded in at least 2 accounts
 * - Total debits = Total credits (balance equation)
 * - Audit trail of all movements
 * - Entry sequence and hash for integrity verification
 *
 * Example: User deposits NGN 100,000
 * Debit: USER_WALLET account +100,000 NGN
 * Credit: CLEARING account -100,000 NGN
 */
@Injectable()
export class LedgerService {
  constructor(private ledgerRepository: LedgerRepository) {}

  /**
   * Generate entry hash for integrity verification
   */
  private generateEntryHash(
    sequence: number,
    transactionId: string,
    accountId: string,
    amount: string,
    direction: LedgerDirection,
    createdAt: Date,
  ): string {
    const data = `${sequence}|${transactionId}|${accountId}|${amount}|${direction}|${createdAt.toISOString()}`;
    return createHash('sha256').update(data).digest('hex');
  }

  /**
   * Get next entry sequence number
   */
  private async getNextSequence(): Promise<number> {
    const lastEntry = await this.ledgerRepository.findOne({
      sort: { field: 'entrySequence', direction: 'DESC' } as any,
    });
    return (lastEntry?.entrySequence || 0) + 1;
  }

  /**
   * Create a double-entry for a transaction
   */
  async recordDoubleEntry(
    transaction: TransactionEntity,
    fromAccount: AccountEntity,
    toAccount: AccountEntity,
    amount: string,
    currency: Currency,
    entryType: EntryType = EntryType.TRANSFER,
    metadata?: Record<string, any>,
    sourceIp?: string,
  ): Promise<[LedgerEntryEntity, LedgerEntryEntity]> {
    if (parseFloat(amount) <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    if (currency !== fromAccount.currency || currency !== toAccount.currency) {
      throw new BadRequestException(
        'All accounts in double-entry must have same currency',
      );
    }

    try {
      const debitSequence = await this.getNextSequence();
      const creditSequence = debitSequence + 1;
      const now = new Date();

      // Create debit entry
      const debitEntry = await this.ledgerRepository.create({
        transactionId: transaction.id,
        accountId: fromAccount.id,
        amount,
        direction: LedgerDirection.DEBIT,
        currency,
        entryType,
        status: EntryStatus.POSTED,
        entrySequence: debitSequence,
        effectiveDate: now,
        sourceIp,
        metadata: {
          ...metadata,
          type: 'debit',
          counterparty: toAccount.id,
        },
      });

      debitEntry.entryHash = this.generateEntryHash(
        debitEntry.entrySequence!,
        debitEntry.transactionId,
        debitEntry.accountId,
        debitEntry.amount,
        debitEntry.direction,
        debitEntry.createdAt,
      );

      await this.ledgerRepository.save(debitEntry);

      // Create credit entry
      const creditEntry = await this.ledgerRepository.create({
        transactionId: transaction.id,
        accountId: toAccount.id,
        amount,
        direction: LedgerDirection.CREDIT,
        currency,
        entryType,
        status: EntryStatus.POSTED,
        entrySequence: creditSequence,
        effectiveDate: now,
        sourceIp,
        counterpartyAccountId: fromAccount.id,
        metadata: {
          ...metadata,
          type: 'credit',
          counterparty: fromAccount.id,
        },
      });

      creditEntry.entryHash = this.generateEntryHash(
        creditEntry.entrySequence!,
        creditEntry.transactionId,
        creditEntry.accountId,
        creditEntry.amount,
        creditEntry.direction,
        creditEntry.createdAt,
      );

      await this.ledgerRepository.save(creditEntry);

      // Link entries
      await this.ledgerRepository.update(debitEntry.id, {
        linkedEntryId: creditEntry.id,
      });

      await this.ledgerRepository.update(creditEntry.id, {
        linkedEntryId: debitEntry.id,
      });

      const isBalanced = await this.ledgerRepository.verifyDoubleEntry(
        transaction.id,
      );

      if (!isBalanced) {
        throw new InternalServerErrorException(
          'Double-entry accounting imbalance detected',
        );
      }

      return [debitEntry, creditEntry];
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to record ledger entries: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Create an FX conversion double-entry
   */
  async recordFxConversion(
    transaction: TransactionEntity,
    fromAccount: AccountEntity,
    toAccount: AccountEntity,
    originalAmount: string,
    convertedAmount: string,
    exchangeRate: string,
    originalCurrency: Currency,
    convertedCurrency: Currency,
    metadata?: Record<string, any>,
    sourceIp?: string,
  ): Promise<[LedgerEntryEntity, LedgerEntryEntity]> {
    if (parseFloat(originalAmount) <= 0 || parseFloat(convertedAmount) <= 0) {
      throw new BadRequestException('Amounts must be positive');
    }

    const now = new Date();
    const sequence = await this.getNextSequence();

    // Entry 1: Debit source account
    const debitOriginal = await this.ledgerRepository.create({
      transactionId: transaction.id,
      accountId: fromAccount.id,
      amount: originalAmount,
      direction: LedgerDirection.DEBIT,
      currency: originalCurrency,
      entryType: EntryType.FX_CONVERSION,
      status: EntryStatus.POSTED,
      entrySequence: sequence,
      effectiveDate: now,
      sourceIp,
      originalAmount,
      originalCurrency,
      exchangeRate,
      counterpartyAccountId: toAccount.id,
      metadata: { ...metadata, type: 'fx_debit_original' },
    });

    debitOriginal.entryHash = this.generateEntryHash(
      debitOriginal.entrySequence!,
      debitOriginal.transactionId,
      debitOriginal.accountId,
      debitOriginal.amount,
      debitOriginal.direction,
      debitOriginal.createdAt,
    );
    await this.ledgerRepository.save(debitOriginal);

    // Entry 2: Credit destination account
    const creditConverted = await this.ledgerRepository.create({
      transactionId: transaction.id,
      accountId: toAccount.id,
      amount: convertedAmount,
      direction: LedgerDirection.CREDIT,
      currency: convertedCurrency,
      entryType: EntryType.FX_CONVERSION,
      status: EntryStatus.POSTED,
      entrySequence: sequence + 1,
      effectiveDate: now,
      sourceIp,
      originalAmount,
      originalCurrency,
      exchangeRate,
      counterpartyAccountId: fromAccount.id,
      metadata: { ...metadata, type: 'fx_credit_converted' },
    });

    creditConverted.entryHash = this.generateEntryHash(
      creditConverted.entrySequence!,
      creditConverted.transactionId,
      creditConverted.accountId,
      creditConverted.amount,
      creditConverted.direction,
      creditConverted.createdAt,
    );
    await this.ledgerRepository.save(creditConverted);

    await this.ledgerRepository.update(debitOriginal.id, {
      linkedEntryId: creditConverted.id,
    });
    await this.ledgerRepository.update(creditConverted.id, {
      linkedEntryId: debitOriginal.id,
    });

    return [debitOriginal, creditConverted];
  }

  /**
   * Create a fee entry
   */
  async recordFee(
    transaction: TransactionEntity,
    account: AccountEntity,
    feeAmount: string,
    feeType: string,
    metadata?: Record<string, any>,
    sourceIp?: string,
  ): Promise<LedgerEntryEntity> {
    if (parseFloat(feeAmount) <= 0) {
      throw new BadRequestException('Fee amount must be positive');
    }

    const sequence = await this.getNextSequence();
    const now = new Date();

    const feeEntry = await this.ledgerRepository.create({
      transactionId: transaction.id,
      accountId: account.id,
      amount: feeAmount,
      direction: LedgerDirection.DEBIT,
      currency: account.currency,
      entryType: EntryType.FEE,
      status: EntryStatus.POSTED,
      entrySequence: sequence,
      effectiveDate: now,
      sourceIp,
      metadata: { ...metadata, feeType },
    });

    feeEntry.entryHash = this.generateEntryHash(
      feeEntry.entrySequence!,
      feeEntry.transactionId,
      feeEntry.accountId,
      feeEntry.amount,
      feeEntry.direction,
      feeEntry.createdAt,
    );

    await this.ledgerRepository.save(feeEntry);
    return feeEntry;
  }

  /**
   * Reverse an entry
   */
  async reverseEntry(
    originalEntryId: string,
    reason: string,
    userId: string,
  ): Promise<LedgerEntryEntity> {
    const originalEntry = await this.ledgerRepository.findById(originalEntryId);
    if (!originalEntry) {
      throw new BadRequestException('Original entry not found');
    }

    if (originalEntry.status === EntryStatus.REVERSED) {
      throw new BadRequestException('Entry has already been reversed');
    }

    if (originalEntry.isImmutable) {
      throw new ForbiddenException('Immutable entry cannot be reversed');
    }

    const sequence = await this.getNextSequence();
    const now = new Date();

    const reversalEntry = await this.ledgerRepository.create({
      transactionId: originalEntry.transactionId,
      accountId: originalEntry.accountId,
      amount: originalEntry.amount,
      direction:
        originalEntry.direction === LedgerDirection.DEBIT
          ? LedgerDirection.CREDIT
          : LedgerDirection.DEBIT,
      currency: originalEntry.currency,
      entryType: EntryType.REVERSAL,
      status: EntryStatus.POSTED,
      entrySequence: sequence,
      effectiveDate: now,
      linkedEntryId: originalEntryId,
      counterpartyAccountId: originalEntry.counterpartyAccountId,
      metadata: {
        reason,
        reversedEntryId: originalEntryId,
        reversedAt: now.toISOString(),
        reversedBy: userId,
      },
    });

    reversalEntry.entryHash = this.generateEntryHash(
      reversalEntry.entrySequence!,
      reversalEntry.transactionId,
      reversalEntry.accountId,
      reversalEntry.amount,
      reversalEntry.direction,
      reversalEntry.createdAt,
    );

    await this.ledgerRepository.save(reversalEntry);

    await this.ledgerRepository.update(originalEntryId, {
      status: EntryStatus.REVERSED,
      metadata: {
        ...originalEntry.metadata,
        reversalEntryId: reversalEntry.id,
        reversedAt: now.toISOString(),
        reversedBy: userId,
        reversalReason: reason,
      },
    });

    return reversalEntry;
  }

  /**
   * Verify entry integrity
   */
  async verifyEntryIntegrity(entryId: string): Promise<boolean> {
    const entry = await this.ledgerRepository.findById(entryId);
    if (!entry) return false;

    const expectedHash = this.generateEntryHash(
      entry.entrySequence!,
      entry.transactionId,
      entry.accountId,
      entry.amount,
      entry.direction,
      entry.createdAt,
    );

    return entry.entryHash === expectedHash;
  }

  /**
   * Get verified balance
   */
  async getVerifiedBalance(accountId: string): Promise<string> {
    return this.ledgerRepository.calculateAccountBalance(accountId);
  }

  /**
   * Reconcile balance
   */
  async reconcileBalance(
    accountId: string,
    cachedBalance: string,
  ): Promise<{ verified: boolean; discrepancy: string }> {
    const ledgerBalance = await this.getVerifiedBalance(accountId);
    const discrepancy = (
      parseFloat(cachedBalance) - parseFloat(ledgerBalance)
    ).toFixed(8);
    const verified = Math.abs(parseFloat(discrepancy)) < 0.00000001;
    return { verified, discrepancy };
  }

  /**
   * Get transaction audit trail
   */
  async getTransactionAuditTrail(
    transactionId: string,
  ): Promise<LedgerEntryEntity[]> {
    return this.ledgerRepository.findByTransactionId(transactionId);
  }

  /**
   * Check sequence integrity
   */
  async checkSequenceIntegrity(): Promise<{
    hasGaps: boolean;
    gaps: number[];
    lastSequence: number;
    totalEntries: number;
  }> {
    const entries = await this.ledgerRepository.findMany({
      sort: { field: 'entrySequence', direction: 'ASC' } as any,
      select: ['id', 'entrySequence'],
    });

    if (entries.length === 0) {
      return { hasGaps: false, gaps: [], lastSequence: 0, totalEntries: 0 };
    }

    const gaps: number[] = [];
    const startSequence = entries[0].entrySequence!;
    const endSequence = entries[entries.length - 1].entrySequence!;

    for (let i = startSequence; i <= endSequence; i++) {
      if (!entries.find((e) => e.entrySequence === i)) {
        gaps.push(i);
      }
    }

    return {
      hasGaps: gaps.length > 0,
      gaps,
      lastSequence: endSequence,
      totalEntries: entries.length,
    };
  }

  /**
   * Get account statement
   */
  async getAccountStatement(
    accountId: string,
    startDate: Date,
    endDate: Date,
    skip = 0,
    take = 10,
  ): Promise<{
    entries: LedgerEntryEntity[];
    total: number;
    openingBalance: string;
    closingBalance: string;
  }> {
    const [entries, total] = await this.ledgerRepository.getAuditTrail(
      accountId,
      startDate,
      endDate,
      skip,
      take,
    );

    const closingBalance = await this.getVerifiedBalance(accountId);

    const allEntriesBeforeStart = await this.ledgerRepository
      .findByAccountId(accountId)
      .then(([entries]) =>
        entries.filter((e) => new Date(e.createdAt) < startDate),
      );

    let openingBalance = '0';
    for (const entry of allEntriesBeforeStart) {
      const amount = parseFloat(entry.amount);
      if (entry.direction === LedgerDirection.CREDIT) {
        openingBalance = (parseFloat(openingBalance) + amount).toFixed(8);
      } else {
        openingBalance = (parseFloat(openingBalance) - amount).toFixed(8);
      }
    }

    return { entries, total, openingBalance, closingBalance };
  }
}
