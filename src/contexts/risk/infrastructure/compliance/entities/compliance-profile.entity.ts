import { BaseEntity } from 'src/common/base/base.entity';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { UserEntity } from 'src/contexts/identity/infrastructure/persistence/users/entities/user.entity';
import { Entity, Column, Index, OneToOne, JoinColumn } from 'typeorm';

@Entity('compliance_profiles')
@Index(['userId'], { unique: true })
@Index(['tier'])
@Index(['riskLevel'])
@Index(['amlStatus'])
export class ComplianceProfileEntity extends BaseEntity {
  @Column()
  userId: string;

  @OneToOne(() => UserEntity, (user) => user.complianceProfile)
  @JoinColumn()
  user: UserEntity;

  @Column({
    type: 'enum',
    enum: ComplianceTier,
    default: ComplianceTier.TIER_1,
  })
  tier: ComplianceTier;

  @Column({ type: 'enum', enum: RiskLevel, nullable: true })
  riskLevel: RiskLevel;

  // ==================== KYC Fields ====================

  /**
   * Bank Verification Number - Primary KYC identifier in Nigeria
   */
  @Column({ nullable: true, select: false })
  bvn: string;

  /**
   * National Identification Number
   */
  @Column({ nullable: true, select: false })
  nin: string;

  /**
   * International Passport Number
   */
  @Column({ nullable: true, select: false })
  passportNumber: string;

  @Column({ type: 'date', nullable: true })
  dateOfBirth: Date;

  @Column({ nullable: true })
  nationality: string;

  @Column({ nullable: true })
  countryOfResidence: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  postalCode: string;

  /**
   * URL to stored identity document
   */
  @Column({ nullable: true })
  documentUrl: string;

  @Column({ nullable: true })
  documentType: string;

  // ==================== AML Screening ====================

  @Column({ default: false })
  amlScreened: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  amlScreenedAt: Date;

  @Column({ nullable: true })
  amlStatus: string;

  @Column({ nullable: true })
  pepStatus: string; // Politically Exposed Person status

  @Column({ nullable: true })
  sanctionStatus: string;

  @Column({ type: 'jsonb', nullable: true })
  amlDetails: Record<string, any>;

  // ==================== Transaction Limits ====================

  @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
  dailyTransactionLimit: string;

  @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
  monthlyTransactionLimit: string;

  @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
  dailyVolumeUsed: string;

  @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
  monthlyVolumeUsed: string;

  @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
  singleTransactionLimit: string;

  @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
  annualVolumeLimit: string;

  @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
  annualVolumeUsed: string;

  // ==================== Risk & Review ====================

  @Column({ default: false })
  isHighRisk: boolean;

  @Column({ nullable: true })
  riskNotes: string;

  @Column({ nullable: true })
  reviewedBy: string;

  @Column({ type: 'timestamptz', nullable: true })
  reviewedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  nextReviewDate: Date;

  @Column({ nullable: true })
  reviewNotes: string;

  @Column({ nullable: true })
  restrictionReason: string;

  // ==================== Source of Funds ====================

  @Column({ nullable: true })
  sourceOfFunds: string;

  @Column({ nullable: true })
  employmentStatus: string;

  @Column({ nullable: true })
  employerName: string;

  @Column({ nullable: true })
  employerAddress: string;

  @Column({ nullable: true })
  annualIncome: string;

  @Column({ nullable: true })
  netWorth: string;

  // ==================== Tax Information ====================

  @Column({ nullable: true, select: false })
  taxId: string;

  @Column({ nullable: true })
  taxCountry: string;

  @Column({ nullable: true })
  taxClassification: string;

  // ==================== Verification Status ====================

  @Column({ default: false })
  isEmailVerified: boolean;

  @Column({ default: false })
  isPhoneVerified: boolean;

  @Column({ default: false })
  isIdentityVerified: boolean;

  @Column({ default: false })
  isAddressVerified: boolean;

  @Column({ default: false })
  isBankAccountLinked: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  identityVerifiedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  addressVerifiedAt: Date;

  // ==================== Compliance Specific Audit Fields ====================

  @Column({ nullable: true })
  kycAgentId: string;

  @Column({ type: 'jsonb', nullable: true })
  additionalData: Record<string, any>;
}
