import { BaseEntity } from 'src/common/base/base.entity';
import { Currency } from 'src/common/enums/currency.enum';
import { SettlementStatus } from 'src/common/enums/settlement-status.enum';
import { SettlementProvider } from 'src/common/enums/settlement-provider.enum';
import { TransactionEntity } from 'src/contexts/finance/infrastructure/persistence/transactions/entities/transaction.entity';
import { Entity, Column, ManyToOne, JoinColumn, Index, Unique } from 'typeorm';

/**
 * Settlement - External provider integration for fund movements
 * Tracks interactions with payment gateways (Paystack, Flutterwave, NIBSS)
 */
@Entity('settlements')
@Index(['transactionId'])
@Index(['provider'])
@Index(['status'])
@Index(['createdAt'])
@Unique(['transactionId', 'provider'])
export class SettlementEntity extends BaseEntity {
  @Column()
  transactionId: string;

  @ManyToOne(() => TransactionEntity, { onDelete: 'RESTRICT' })
  @JoinColumn()
  transaction: TransactionEntity;

  @Column({ type: 'enum', enum: SettlementProvider })
  provider: SettlementProvider;

  /**
   * External reference from the payment provider
   * e.g., Paystack reference, Flutterwave transaction ID
   */
  @Column()
  externalRef: string;

  @Column({
    type: 'decimal',
    precision: 18,
    scale: 8,
  })
  amount: string;

  @Column({ type: 'enum', enum: Currency })
  currency: Currency;

  @Column({
    type: 'enum',
    enum: SettlementStatus,
    default: SettlementStatus.INITIATED,
  })
  status: SettlementStatus;

  /**
   * Raw response from the payment provider for debugging/audit
   */
  @Column({ type: 'jsonb', nullable: true })
  rawResponse: Record<string, any>;

  /**
   * Webhook/callback data from provider
   */
  @Column({ type: 'jsonb', nullable: true })
  webhookData: Record<string, any>;

  @Column({ type: 'timestamptz', nullable: true })
  settledAt: Date;

  /**
   * Error details if settlement failed
   */
  @Column({ nullable: true })
  failureReason: string;
}
