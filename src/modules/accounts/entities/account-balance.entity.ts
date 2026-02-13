import { BaseEntity } from 'src/common/base/base.entity';
import { AccountEntity } from './account.entity';
import { Entity, Column, OneToOne, JoinColumn, Index, Check } from 'typeorm';

/**
 * AccountBalanceEntity - Tracks balance information for accounts
 *
 */
@Entity('account_balances')
@Index(['accountId'], { unique: true })
export class AccountBalanceEntity extends BaseEntity {
  @Column()
  accountId: string;

  @OneToOne(() => AccountEntity, (account) => account.balance, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  account: AccountEntity;

  /**
   * Available balance for operations (not locked or pending)
   */
  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
    default: 0,
  })
  @Check(`"available" >= 0`)
  available: string;

  /**
   * Locked/reserved balance (holds, pending disputes, etc.)
   */
  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
    default: 0,
  })
  @Check(`"locked" >= 0`)
  locked: string;

  /**
   * Pending credit (transactions in-flight, not yet posted)
   */
  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
    default: 0,
    name: 'pending_credit',
  })
  @Check(`"pending_credit" >= 0`)
  pendingCredit: string;

  /**
   * Pending debit (withdrawals in-flight, not yet posted)
   */
  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
    default: 0,
    name: 'pending_debit',
  })
  @Check(`"pending_debit" >= 0`)
  pendingDebit: string;

  /**
   * Cached ledger balance for quick reads
   */
  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
    nullable: true,
    name: 'ledger_balance',
  })
  ledgerBalance: string;

  /**
   * Last time the ledger balance was reconciled
   */
  @Column({ type: 'timestamptz', nullable: true, name: 'last_reconciled_at' })
  lastReconciledAt: Date;

  /**
   * Last activity timestamp
   */
  @Column({ type: 'timestamptz', nullable: true, name: 'last_activity_at' })
  lastActivityAt: Date;
}
