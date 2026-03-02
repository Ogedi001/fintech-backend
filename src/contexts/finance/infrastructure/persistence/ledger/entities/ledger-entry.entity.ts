import { BaseEntity } from 'src/common/base/base.entity';
import { Currency } from 'src/common/enums/currency.enum';
import { LedgerDirection } from 'src/common/enums/ledger-direction.enum';
import { EntryType } from 'src/common/enums/entry-type.enum';
import { EntryStatus } from 'src/common/enums/entry-status.enum';
import { TransactionEntity } from 'src/contexts/finance/infrastructure/persistence/transactions/entities/transaction.entity';
import { AccountEntity } from 'src/contexts/finance/infrastructure/persistence/accounts/entities/account.entity';
import { Entity, Column, ManyToOne, JoinColumn, Index, Check } from 'typeorm';

/**
 * LedgerEntry - SOURCE OF TRUTH for all financial movements
 *
 * Double-entry accounting: Every transaction creates at least 2 entries
 * - One DEBIT to the source account
 * - One CREDIT to the destination account
 *
 * Amount is always stored as positive, direction (DR/CR) determines the impact
 *
 * Integrity Features:
 * - entrySequence: Auto-incrementing sequence for gap detection
 * - entryHash: SHA-256 hash for tampering detection
 * - Database-level CHECK constraints for data integrity
 */
@Entity('ledger_entries')
@Index(['transactionId'])
@Index(['accountId'])
@Index(['currency'])
@Index(['createdAt'])
@Index(['accountId', 'createdAt'])
@Index(['entrySequence'], { unique: true })
export class LedgerEntryEntity extends BaseEntity {
  @Column()
  transactionId: string;

  @ManyToOne(() => TransactionEntity, { onDelete: 'RESTRICT' })
  @JoinColumn()
  transaction: TransactionEntity;

  @Column()
  accountId: string;

  @ManyToOne(() => AccountEntity, { onDelete: 'RESTRICT' })
  @JoinColumn()
  account: AccountEntity;

  @Column({ type: 'enum', enum: Currency })
  currency: Currency;

  /**
   * Amount is always positive.
   * Direction (DR/CR) determines whether it's added or subtracted from balance
   */
  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
  })
  @Check(`amount > 0`)
  amount: string;

  @Column({
    type: 'enum',
    enum: LedgerDirection,
  })
  direction: LedgerDirection;

  /**
   * Entry type for classification and reporting
   */
  @Column({
    type: 'enum',
    enum: EntryType,
    default: EntryType.TRANSFER,
  })
  entryType: EntryType;

  /**
   * Entry status for workflow control
   */
  @Column({
    type: 'enum',
    enum: EntryStatus,
    default: EntryStatus.POSTED,
  })
  status: EntryStatus;

  /**
   * Auto-incrementing sequence number for gap detection
   * CRITICAL: Used to detect missing or tampered entries
   */
  @Column({ type: 'bigint', name: 'entry_sequence', unique: true })
  entrySequence: number;

  /**
   * SHA-256 hash of critical fields for integrity verification
   * Hash includes: entrySequence, transactionId, accountId, amount, direction, createdAt
   */
  @Column({ length: 64, name: 'entry_hash', unique: true })
  entryHash: string;

  /**
   * Effective date for regulatory compliance and backdating support
   * Separate from createdAt (system timestamp)
   */
  @Column({ type: 'timestamptz', name: 'effective_date' })
  effectiveDate: Date;

  /**
   * Optional reference to linking entries (for double-entry reconciliation)
   */
  @Column({ nullable: true, name: 'linked_entry_id' })
  linkedEntryId: string;

  /**
   * Self-referential relationship for linked entry navigation
   */
  @ManyToOne(() => LedgerEntryEntity, { nullable: true })
  @JoinColumn({ name: 'linked_entry_id' })
  linkedEntry: LedgerEntryEntity;

  /**
   * Counterparty account ID for complete audit trail
   */
  @Column({ nullable: true, name: 'counterparty_account_id' })
  counterpartyAccountId: string;

  /**
   * Counterparty name for external accounts
   */
  @Column({ nullable: true, name: 'counterparty_name' })
  counterpartyName: string;

  /**
   * Counterparty bank/code for external transfers
   */
  @Column({ nullable: true, name: 'counterparty_bank_code' })
  counterpartyBankCode: string;

  /**
   * Original amount in source currency for FX transactions
   */
  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
    nullable: true,
    name: 'original_amount',
  })
  originalAmount: string;

  /**
   * Original currency for FX transactions
   */
  @Column({
    type: 'enum',
    enum: Currency,
    nullable: true,
    name: 'original_currency',
  })
  originalCurrency: Currency;

  /**
   * Exchange rate applied for FX conversions
   */
  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
    nullable: true,
    name: 'exchange_rate',
  })
  exchangeRate: string;

  /**
   * Source IP address for compliance and security
   */
  @Column({ nullable: true, name: 'source_ip' })
  sourceIp: string;

  /**
   * Immutable flag for high-value entries
   * Once set to true, entry cannot be modified or deleted
   */
  @Column({ default: false, name: 'is_immutable' })
  isImmutable: boolean;

  /**
   * Optional metadata for audit trail
   */
  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  /**
   * Notes or description for manual entries
   */
  @Column({ type: 'text', nullable: true })
  notes: string;
}
