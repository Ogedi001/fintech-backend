import { UserEntity } from 'src/contexts/identity/infrastructure/persistence/users/entities/user.entity';
import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  Index,
} from 'typeorm';
import { TransactionEntity } from 'src/contexts/finance/infrastructure/persistence/transactions/entities/transaction.entity';
import { WalletStatus } from 'src/common/enums/wallet-status.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import { BaseEntity } from 'src/common/base/base.entity';
import { AccountEntity } from 'src/contexts/finance/infrastructure/persistence/accounts/entities/account.entity';

@Entity('wallets')
@Index(['userId'])
export class WalletEntity extends BaseEntity {
  @Column()
  userId: string;

  @Column({
    type: 'enum',
    enum: WalletStatus,
    default: WalletStatus.ACTIVE,
  })
  status: WalletStatus;

  @Column({
    type: 'enum',
    enum: RiskLevel,
    default: RiskLevel.LOW,
  })
  riskLevel: RiskLevel;

  @OneToOne(() => UserEntity, (user) => user.wallet, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  user: UserEntity;

  @OneToMany(() => TransactionEntity, (tx) => tx.wallet)
  transactions: TransactionEntity[];

  @OneToMany(() => AccountEntity, (account) => account.wallet)
  accounts: AccountEntity[];
}
