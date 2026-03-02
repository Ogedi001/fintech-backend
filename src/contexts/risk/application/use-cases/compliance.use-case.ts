import { Inject, Injectable } from '@nestjs/common';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import { RiskPolicyDomainService } from '../../domain/services/risk-policy.domain-service';
import { RISK_TOKENS } from '../ports/tokens';
import type { RiskFacadePort } from '../ports/risk-facade.port';
import {
  CreateComplianceProfileDto,
  UpdateComplianceDto,
  UpdateLimitsDto,
} from 'src/contexts/risk/infrastructure/compliance/dto/compliance.dto';

@Injectable()
export class ComplianceUseCase {
  constructor(
    @Inject(RISK_TOKENS.FACADE)
    private readonly facade: RiskFacadePort,
    private readonly policy: RiskPolicyDomainService,
  ) {}

  createProfile(dto: CreateComplianceProfileDto) {
    return this.facade.createProfile(dto);
  }

  getProfileByUserId(userId: string) {
    return this.facade.getProfileByUserId(userId);
  }

  updateProfile(userId: string, dto: UpdateComplianceDto) {
    return this.facade.updateProfile(userId, dto);
  }

  updateLimits(userId: string, dto: UpdateLimitsDto) {
    return this.facade.updateLimits(userId, dto);
  }

  upgradeTier(userId: string, tier: ComplianceTier) {
    return this.facade.upgradeTier(userId, tier);
  }

  updateRiskLevel(userId: string, riskLevel: RiskLevel) {
    return this.facade.updateRiskLevel(userId, riskLevel);
  }

  markIdentityVerified(userId: string) {
    return this.facade.markIdentityVerified(userId);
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
    return this.facade.recordAmlScreening(userId, amlResult);
  }

  checkTransactionLimits(userId: string, amount: string) {
    this.policy.validateAmount(amount);
    return this.facade.checkTransactionLimits(userId, amount);
  }

  getHighRiskProfiles() {
    return this.facade.getHighRiskProfiles();
  }

  getProfilesRequiringReview() {
    return this.facade.getProfilesRequiringReview();
  }

  getProfilesByTier(tier: ComplianceTier) {
    return this.facade.getProfilesByTier(tier);
  }

  getProfilesByRiskLevel(riskLevel: RiskLevel) {
    return this.facade.getProfilesByRiskLevel(riskLevel);
  }

  scheduleReview(userId: string, reviewDate: Date, notes?: string) {
    return this.facade.scheduleReview(userId, reviewDate, notes);
  }

  addRestriction(userId: string, reason: string) {
    return this.facade.addRestriction(userId, reason);
  }

  removeRestriction(userId: string) {
    return this.facade.removeRestriction(userId);
  }
}
