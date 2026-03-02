import { Injectable } from '@nestjs/common';
import { ComplianceService } from 'src/contexts/risk/infrastructure/compliance/services/compliance.service';
import { RiskFacadePort } from '../../application/ports/risk-facade.port';

@Injectable()
export class RiskFacadeAdapter implements RiskFacadePort {
  constructor(private readonly complianceService: ComplianceService) {}

  createProfile(dto: Parameters<ComplianceService['createProfile']>[0]) {
    return this.complianceService.createProfile(dto);
  }

  getProfileByUserId(userId: string) {
    return this.complianceService.getProfileByUserId(userId);
  }

  updateProfile(
    userId: string,
    dto: Parameters<ComplianceService['updateProfile']>[1],
  ) {
    return this.complianceService.updateProfile(userId, dto);
  }

  updateLimits(userId: string, dto: Parameters<ComplianceService['updateLimits']>[1]) {
    return this.complianceService.updateLimits(userId, dto);
  }

  upgradeTier(userId: string, tier: Parameters<ComplianceService['upgradeTier']>[1]) {
    return this.complianceService.upgradeTier(userId, tier);
  }

  updateRiskLevel(
    userId: string,
    riskLevel: Parameters<ComplianceService['updateRiskLevel']>[1],
  ) {
    return this.complianceService.updateRiskLevel(userId, riskLevel);
  }

  markIdentityVerified(userId: string) {
    return this.complianceService.markIdentityVerified(userId);
  }

  recordAmlScreening(
    userId: string,
    amlResult: Parameters<ComplianceService['recordAmlScreening']>[1],
  ) {
    return this.complianceService.recordAmlScreening(userId, amlResult);
  }

  checkTransactionLimits(userId: string, amount: string) {
    return this.complianceService.checkTransactionLimits(userId, amount);
  }

  getHighRiskProfiles() {
    return this.complianceService.getHighRiskProfiles();
  }

  getProfilesRequiringReview() {
    return this.complianceService.getProfilesRequiringReview();
  }

  getProfilesByTier(tier: Parameters<ComplianceService['getProfilesByTier']>[0]) {
    return this.complianceService.getProfilesByTier(tier);
  }

  getProfilesByRiskLevel(
    riskLevel: Parameters<ComplianceService['getProfilesByRiskLevel']>[0],
  ) {
    return this.complianceService.getProfilesByRiskLevel(riskLevel);
  }

  scheduleReview(
    userId: string,
    reviewDate: Date,
    notes?: string,
  ) {
    return this.complianceService.scheduleReview(userId, reviewDate, notes);
  }

  addRestriction(userId: string, reason: string) {
    return this.complianceService.addRestriction(userId, reason);
  }

  removeRestriction(userId: string) {
    return this.complianceService.removeRestriction(userId);
  }
}
