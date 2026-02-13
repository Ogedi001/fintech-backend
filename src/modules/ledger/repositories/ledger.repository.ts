import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LedgerEntryEntity } from '../entities/ledger-entry.entity';
import { BaseRepository } from 'src/common/base/base.repository';
import { Currency } from 'src/common/enums/currency.enum';
import { LedgerDirection } from 'src/common/enums/ledger-direction.enum';

@Injectable()
export class LedgerRepository extends BaseRepository<LedgerEntryEntity> {
  constructor(
    @InjectRepository(LedgerEntryEntity)
    private ledgerRepository: Repository<LedgerEntryEntity>,
  ) {
    super(ledgerRepository);
  }

  /**
   * Find all entries for a transaction
   */
  async findByTransactionId(
    transactionId: string,
  ): Promise<LedgerEntryEntity[]> {
    return this.ledgerRepository.find({
      where: { transactionId },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Find all entries for an account
   */
  async findByAccountId(
    accountId: string,
    skip = 0,
    take = 10,
  ): Promise<[LedgerEntryEntity[], number]> {
    return this.ledgerRepository.findAndCount({
      where: { accountId },
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }

  /**
   * Calculate account balance from ledger entries
   * This is the SOURCE OF TRUTH for balances
   */
  async calculateAccountBalance(accountId: string): Promise<string> {
    const result = await this.ledgerRepository
      .createQueryBuilder('ledger')
      .select('SUM(ledger.amount)', 'total')
      .where('ledger.accountId = :accountId', { accountId })
      .andWhere('ledger.direction = :direction', {
        direction: LedgerDirection.CREDIT,
      })
      .groupBy('ledger.accountId')
      .getRawOne();

    const creditTotal = result?.total || '0';

    const debitResult = await this.ledgerRepository
      .createQueryBuilder('ledger')
      .select('SUM(ledger.amount)', 'total')
      .where('ledger.accountId = :accountId', { accountId })
      .andWhere('ledger.direction = :direction', {
        direction: LedgerDirection.DEBIT,
      })
      .groupBy('ledger.accountId')
      .getRawOne();

    const debitTotal = debitResult?.total || '0';

    return (parseFloat(creditTotal) - parseFloat(debitTotal)).toFixed(8);
  }

  /**
   * Verify double-entry accounting for a transaction
   */
  async verifyDoubleEntry(transactionId: string): Promise<boolean> {
    const entries = await this.findByTransactionId(transactionId);

    if (entries.length < 2) {
      return false;
    }

    // Sum of debits must equal sum of credits
    const debits = entries
      .filter((e) => e.direction === LedgerDirection.DEBIT)
      .reduce((sum, e) => sum + parseFloat(e.amount), 0);

    const credits = entries
      .filter((e) => e.direction === LedgerDirection.CREDIT)
      .reduce((sum, e) => sum + parseFloat(e.amount), 0);

    return Math.abs(debits - credits) < 0.00000001; // Account for floating point
  }

  /**
   * Find matching debit/credit pair
   */
  async findLinkedEntry(entryId: string): Promise<LedgerEntryEntity | null> {
    const entry = await this.findById(entryId);
    if (!entry || !entry.linkedEntryId) {
      return null;
    }
    return this.findById(entry.linkedEntryId);
  }

  /**
   * Audit trail for an account
   */
  async getAuditTrail(
    accountId: string,
    startDate: Date,
    endDate: Date,
    skip = 0,
    take = 10,
  ): Promise<[LedgerEntryEntity[], number]> {
    return this.ledgerRepository.findAndCount({
      where: {
        accountId,
        createdAt: {
          $gte: startDate,
          $lte: endDate,
        },
      },
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }
}
