import { Injectable } from '@nestjs/common';
import { ComplianceService } from 'src/modules/compliance/services/compliance.service';
import {
  CreateComplianceProfileDto,
  UpdateComplianceDto,
  UpdateLimitsDto,
} from 'src/modules/compliance/dto/compliance.dto';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import { RiskPolicyDomain } from '../domain/risk-policy.domain';

@Injectable()
export class RiskApplicationService {
  constructor(
    private readonly complianceService: ComplianceService,
    private readonly riskPolicyDomain: RiskPolicyDomain,
  ) {}

  createProfile(dto: CreateComplianceProfileDto) {
    return this.complianceService.createProfile(dto);
  }

  getProfileByUserId(userId: string) {
    return this.complianceService.getProfileByUserId(userId);
  }

  updateProfile(userId: string, dto: UpdateComplianceDto) {
    return this.complianceService.updateProfile(userId, dto);
  }

  updateLimits(userId: string, dto: UpdateLimitsDto) {
    return this.complianceService.updateLimits(userId, dto);
  }

  upgradeTier(userId: string, tier: ComplianceTier) {
    return this.complianceService.upgradeTier(userId, tier);
  }

  updateRiskLevel(userId: string, riskLevel: RiskLevel) {
    return this.complianceService.updateRiskLevel(userId, riskLevel);
  }

  markIdentityVerified(userId: string) {
    return this.complianceService.markIdentityVerified(userId);
  }

  recordAmlScreening(
    userId: string,
    amlResult: {
      status: string;
      pepStatus?: string;
      sanctionStatus?: string;
      details?: Record<string, any>;
    },
  ) {
    return this.complianceService.recordAmlScreening(userId, amlResult);
  }

  checkTransactionLimits(userId: string, amount: string) {
    this.riskPolicyDomain.validateAmount(amount);
    return this.complianceService.checkTransactionLimits(userId, amount);
  }

  getHighRiskProfiles() {
    return this.complianceService.getHighRiskProfiles();
  }

  getProfilesRequiringReview() {
    return this.complianceService.getProfilesRequiringReview();
  }

  getProfilesByTier(tier: ComplianceTier) {
    return this.complianceService.getProfilesByTier(tier);
  }

  getProfilesByRiskLevel(riskLevel: RiskLevel) {
    return this.complianceService.getProfilesByRiskLevel(riskLevel);
  }

  scheduleReview(userId: string, reviewDate: Date, notes?: string) {
    return this.complianceService.scheduleReview(userId, reviewDate, notes);
  }

  addRestriction(userId: string, reason: string) {
    return this.complianceService.addRestriction(userId, reason);
  }

  removeRestriction(userId: string) {
    return this.complianceService.removeRestriction(userId);
  }
}
