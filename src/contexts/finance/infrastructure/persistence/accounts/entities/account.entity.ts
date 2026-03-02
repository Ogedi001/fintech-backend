import { BaseEntity } from 'src/common/base/base.entity';
import { Currency } from 'src/common/enums/currency.enum';
import { AccountType } from 'src/common/enums/account-type.enum';
import { AccountStatus } from 'src/common/enums/account-status.enum';
import { AccountOwnerType } from 'src/common/enums/account-owner-type.enum';
import { WalletEntity } from 'src/contexts/finance/infrastructure/persistence/wallets/entities/wallet.entity';
import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
  Index,
  Unique,
  Check,
} from 'typeorm';
import { AccountBalanceEntity } from './account-balance.entity';

/**
 * AccountEntity - Represents a financial account in the system
 *
 */
@Entity('accounts')
@Index(['walletId', 'currency', 'type'], { unique: true })
@Index(['ownerType', 'ownerId', 'currency'])
@Index(['accountCode'])
@Index(['accountNumber'])
@Index(['status', 'createdAt'])
export class AccountEntity extends BaseEntity {
  @Column({ nullable: true })
  walletId: string;

  @ManyToOne(() => WalletEntity, (wallet) => wallet.accounts, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  wallet: WalletEntity;

  /**
   * Internal unique account code for ledger references
   * Format: {TYPE}-{CURRENCY}-{SEQUENCE} e.g., "WALLET-USD-000001"
   */
  @Column({ unique: true, length: 30, name: 'account_code' })
  accountCode: string;

  /**
   * Human-readable account number for customer display
   * Format varies by region
   */
  @Column({ nullable: true, unique: true, length: 34, name: 'account_number' })
  accountNumber: string;

  @Column({
    type: 'enum',
    enum: AccountOwnerType,
    default: AccountOwnerType.USER,
  })
  ownerType: AccountOwnerType;

  @Column({ nullable: true })
  ownerId: string;

  @Column({ type: 'enum', enum: Currency })
  currency: Currency;

  @Column({ type: 'enum', enum: AccountType, default: AccountType.WALLET })
  type: AccountType;

  @Column({
    type: 'enum',
    enum: AccountStatus,
    default: AccountStatus.ACTIVE,
  })
  status: AccountStatus;

  /**
   * Last activity timestamp for dormancy tracking
   */
  @Column({ type: 'timestamptz', nullable: true, name: 'last_activity_at' })
  lastActivityAt: Date;

  /**
   * When account was marked as dormant
   */
  @Column({ type: 'timestamptz', nullable: true, name: 'dormant_since' })
  dormantSince: Date;

  /**
   * Whether account is dormant
   */
  @Column({ default: false, name: 'is_dormant' })
  isDormant: boolean;

  /**
   * Account hold information (regulatory, dispute, etc.)
   */
  @Column({ type: 'jsonb', nullable: true, name: 'hold_info' })
  holdInfo: {
    reason: string;
    heldBy: string;
    heldAt?: Date;
    releaseDate?: Date;
    reference?: string;
  };

  /**
   * Internal notes
   */
  @Column({ type: 'text', nullable: true })
  notes: string;

  @OneToOne(() => AccountBalanceEntity, (balance) => balance.account, {
    cascade: true,
  })
  balance: AccountBalanceEntity;
}
