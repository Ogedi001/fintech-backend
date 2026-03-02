import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import {
  CreateComplianceProfileDto,
  UpdateComplianceDto,
  UpdateLimitsDto,
} from 'src/contexts/risk/infrastructure/compliance/dto/compliance.dto';
import { ComplianceProfileEntity } from 'src/contexts/risk/infrastructure/compliance/entities/compliance-profile.entity';

export interface RiskFacadePort {
  createProfile(dto: CreateComplianceProfileDto): Promise<ComplianceProfileEntity>;
  getProfileByUserId(userId: string): Promise<ComplianceProfileEntity>;
  updateProfile(
    userId: string,
    dto: UpdateComplianceDto,
  ): Promise<ComplianceProfileEntity>;
  updateLimits(userId: string, dto: UpdateLimitsDto): Promise<ComplianceProfileEntity>;
  upgradeTier(userId: string, tier: ComplianceTier): Promise<ComplianceProfileEntity>;
  updateRiskLevel(
    userId: string,
    riskLevel: RiskLevel,
  ): Promise<ComplianceProfileEntity>;
  markIdentityVerified(userId: string): Promise<ComplianceProfileEntity>;
  recordAmlScreening(
    userId: string,
    amlResult: {
      status: string;
      pepStatus?: string;
      sanctionStatus?: string;
      details?: Record<string, any>;
    },
  ): Promise<ComplianceProfileEntity>;
  checkTransactionLimits(
    userId: string,
    amount: string,
  ): Promise<{
    allowed: boolean;
    reason?: string;
    dailyRemaining?: string;
    monthlyRemaining?: string;
    singleAllowed?: boolean;
  }>;
  getHighRiskProfiles(): Promise<ComplianceProfileEntity[]>;
  getProfilesRequiringReview(): Promise<ComplianceProfileEntity[]>;
  getProfilesByTier(tier: ComplianceTier): Promise<ComplianceProfileEntity[]>;
  getProfilesByRiskLevel(riskLevel: RiskLevel): Promise<ComplianceProfileEntity[]>;
  scheduleReview(
    userId: string,
    reviewDate: Date,
    notes?: string,
  ): Promise<ComplianceProfileEntity>;
  addRestriction(userId: string, reason: string): Promise<ComplianceProfileEntity>;
  removeRestriction(userId: string): Promise<ComplianceProfileEntity>;
}
