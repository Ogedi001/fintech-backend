import { DeepPartial } from 'typeorm';
import { ComplianceProfileEntity } from '../entities/compliance-profile.entity';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';

export interface IComplianceProfileRepository {
  findById(id: string): Promise<ComplianceProfileEntity | null>;

  findByUserId(userId: string): Promise<ComplianceProfileEntity | null>;

  findAll(): Promise<ComplianceProfileEntity[]>;

  create(
    data: DeepPartial<ComplianceProfileEntity>,
  ): ComplianceProfileEntity;

  save(profile: ComplianceProfileEntity): Promise<ComplianceProfileEntity>;

  findByTier(tier: ComplianceTier): Promise<ComplianceProfileEntity[]>;

  findByRiskLevel(riskLevel: RiskLevel): Promise<ComplianceProfileEntity[]>;

  findHighRiskProfiles(): Promise<ComplianceProfileEntity[]>;

  findRequiringReview(): Promise<ComplianceProfileEntity[]>;

  findPendingKycVerification(): Promise<ComplianceProfileEntity[]>;

  updateTier(userId: string, tier: ComplianceTier): Promise<void>;

  updateRiskLevel(userId: string, riskLevel: RiskLevel): Promise<void>;

  updateLimits(
    userId: string,
    limits: {
      dailyLimit?: string;
      monthlyLimit?: string;
      singleLimit?: string;
    },
  ): Promise<void>;

  incrementVolumeUsed(
    userId: string,
    amount: string,
    period: 'daily' | 'monthly' | 'annual',
  ): Promise<void>;
}
