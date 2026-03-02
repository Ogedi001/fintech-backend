import { BaseEntity } from 'src/common/base/base.entity';
import { Currency } from 'src/common/enums/currency.enum';
import { TransactionStatus } from 'src/common/enums/transaction-status.enum';
import { TransactionType } from 'src/common/enums/transaction-type.enum';
import { WalletEntity } from 'src/contexts/finance/infrastructure/persistence/wallets/entities/wallet.entity';
import { Check, Column, Entity, Index, ManyToOne, Unique } from 'typeorm';

@Entity('transactions')
@Index(['userId'])
@Index(['walletId'])
@Index(['status'])
@Index(['createdAt'])
@Unique(['reference'])
@Unique(['idempotencyKey', 'userId'])
export class TransactionEntity extends BaseEntity {
  /**
   * Unique transaction reference for external communication
   * Format: TX-{YYYYMMDD}-{sequence}
   */
  @Column({ unique: true })
  reference: string;

  @Column()
  walletId: string;

  @ManyToOne(() => WalletEntity, (wallet) => wallet.transactions, {
    onDelete: 'RESTRICT',
  })
  wallet: WalletEntity;

  @Column()
  userId: string;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column({ type: 'enum', enum: TransactionStatus })
  status: TransactionStatus;

  @Column({ type: 'enum', enum: Currency })
  fromCurrency: Currency;

  @Column({ type: 'enum', enum: Currency })
  toCurrency: Currency;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  fromAmount: string;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  toAmount: string;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  rate: string;

  @Column({ type: 'decimal', precision: 18, scale: 8, default: 0 })
  @Check(`fee >= 0`)
  fee: string;

  /**
   * Idempotency key for safe retries
   */
  @Column()
  idempotencyKey: string;

  /**
   * Metadata can include: thirdPartyRef, reason, notes, additionalData
   */
  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date;
}
