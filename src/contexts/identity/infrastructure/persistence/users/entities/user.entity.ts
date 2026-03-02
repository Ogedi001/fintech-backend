import { BaseEntity } from 'src/common/base/base.entity';
import { UserStatus } from 'src/common/enums/user-status.enum';
import { WalletEntity } from 'src/contexts/finance/infrastructure/persistence/wallets/entities/wallet.entity';
import { RoleEntity } from 'src/contexts/identity/infrastructure/persistence/roles/entities/role.entity';
import { ComplianceProfileEntity } from 'src/contexts/risk/infrastructure/compliance/entities/compliance-profile.entity';
import {
  Entity,
  Column,
  OneToOne,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

@Entity('users')
@Index(['email'], { unique: true })
export class UserEntity extends BaseEntity {
  @Column()
  email: string;

  @Column({ select: false })
  passwordHash: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @Column()
  roleId: string;

  @ManyToOne(() => RoleEntity, { eager: true, onDelete: 'RESTRICT' })
  @JoinColumn()
  role: RoleEntity;

  @Column({ type: 'timestamptz', nullable: true })
  lastLoginAt: Date;

  @OneToOne(() => WalletEntity, (wallet) => wallet.user, {
    nullable: true,
    cascade: true,
  })
  wallet: WalletEntity;

  @OneToOne(() => ComplianceProfileEntity, (compliance) => compliance.user, {
    nullable: true,
    cascade: true,
  })
  complianceProfile: ComplianceProfileEntity;
}
