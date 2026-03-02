import { Injectable, NotFoundException } from '@nestjs/common';
import { ComplianceProfileEntity } from '../entities/compliance-profile.entity';
import type { IComplianceProfileRepository } from '../repositories/compliance-profile.repository.interface';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import {
  CreateComplianceProfileDto,
  UpdateComplianceDto,
  UpdateLimitsDto,
} from '../dto/compliance.dto';
import { Inject } from '@nestjs/common';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Injectable()
export class ComplianceService {
  constructor(
    @Inject(ProviderTokens.IComplianceProfileRepository)
    private readonly complianceProfileRepository: IComplianceProfileRepository,
  ) {}

  async createProfile(
    dto: CreateComplianceProfileDto,
  ): Promise<ComplianceProfileEntity> {
    const existing = await this.complianceProfileRepository.findByUserId(
      dto.userId,
    );

    if (existing) {
      throw new Error('Compliance profile already exists for this user');
    }

    const profile = this.complianceProfileRepository.create({
      userId: dto.userId,
      bvn: dto.bvn,
      nin: dto.nin,
      nationality: dto.nationality,
      countryOfResidence: dto.countryOfResidence,
      dateOfBirth: dto.dateOfBirth,
      address: dto.address,
      city: dto.city,
      state: dto.state,
      postalCode: dto.postalCode,
      sourceOfFunds: dto.sourceOfFunds,
      annualIncome: dto.annualIncome,
      tier: ComplianceTier.TIER_1,
      riskLevel: RiskLevel.LOW,
      dailyTransactionLimit: '100000', // Default daily limit: ₦100,000
      monthlyTransactionLimit: '500000', // Default monthly limit: ₦500,000
      singleTransactionLimit: '50000', // Default single limit: ₦50,000
      annualVolumeLimit: '5000000', // Default annual limit: ₦5M
    });

    return this.complianceProfileRepository.save(profile);
  }

  async getProfileByUserId(userId: string): Promise<ComplianceProfileEntity> {
    const profile = await this.complianceProfileRepository.findByUserId(userId);

    if (!profile) {
      throw new NotFoundException('Compliance profile not found');
    }

    return profile;
  }

  async updateProfile(
    userId: string,
    dto: UpdateComplianceDto,
  ): Promise<ComplianceProfileEntity> {
    const profile = await this.getProfileByUserId(userId);

    Object.assign(profile, dto);

    return this.complianceProfileRepository.save(profile);
  }

  async updateLimits(
    userId: string,
    dto: UpdateLimitsDto,
  ): Promise<ComplianceProfileEntity> {
    await this.complianceProfileRepository.updateLimits(userId, {
      dailyLimit: dto.dailyLimit,
      monthlyLimit: dto.monthlyLimit,
      singleLimit: dto.singleTransactionLimit,
    });

    return this.getProfileByUserId(userId);
  }

  async upgradeTier(
    userId: string,
    newTier: ComplianceTier,
  ): Promise<ComplianceProfileEntity> {
    const profile = await this.getProfileByUserId(userId);

    // Validate tier upgrade path
    const tierHierarchy = [
      ComplianceTier.TIER_1,
      ComplianceTier.TIER_2,
      ComplianceTier.TIER_3,
    ];

    const currentIndex = tierHierarchy.indexOf(profile.tier);
    const newIndex = tierHierarchy.indexOf(newTier);

    if (newIndex <= currentIndex) {
      throw new Error('Cannot downgrade tier');
    }

    await this.complianceProfileRepository.updateTier(userId, newTier);

    // Update limits based on new tier
    const limitsByTier = {
      [ComplianceTier.TIER_1]: {
        daily: '100000',
        monthly: '500000',
        single: '50000',
      },
      [ComplianceTier.TIER_2]: {
        daily: '500000',
        monthly: '2000000',
        single: '250000',
      },
      [ComplianceTier.TIER_3]: {
        daily: '5000000',
        monthly: '20000000',
        single: '10000000',
      },
    };

    const newLimits = limitsByTier[newTier];

    await this.complianceProfileRepository.updateLimits(userId, {
      dailyLimit: newLimits.daily,
      monthlyLimit: newLimits.monthly,
      singleLimit: newLimits.single,
    });

    return this.getProfileByUserId(userId);
  }

  async updateRiskLevel(
    userId: string,
    riskLevel: RiskLevel,
  ): Promise<ComplianceProfileEntity> {
    await this.complianceProfileRepository.updateRiskLevel(userId, riskLevel);

    return this.getProfileByUserId(userId);
  }

  async markIdentityVerified(userId: string): Promise<ComplianceProfileEntity> {
    const profile = await this.getProfileByUserId(userId);

    profile.isIdentityVerified = true;
    profile.identityVerifiedAt = new Date();

    // Auto-upgrade to TIER_2 if identity is verified
    if (profile.tier === ComplianceTier.TIER_1) {
      profile.tier = ComplianceTier.TIER_2;
    }

    return this.complianceProfileRepository.save(profile);
  }

  async recordAmlScreening(
    userId: string,
    amlResult: {
      status: string;
      pepStatus?: string;
      sanctionStatus?: string;
      details?: Record<string, any>;
    },
  ): Promise<ComplianceProfileEntity> {
    const profile = await this.getProfileByUserId(userId);

    profile.amlScreened = true;
    profile.amlScreenedAt = new Date();
    profile.amlStatus = amlResult.status;
    profile.pepStatus = amlResult.pepStatus ?? profile.pepStatus;
    profile.sanctionStatus = amlResult.sanctionStatus ?? profile.sanctionStatus;
    profile.amlDetails = amlResult.details ?? profile.amlDetails;

    // Mark as high risk if PEP or sanction match
    if (
      amlResult.pepStatus === 'MATCH' ||
      amlResult.sanctionStatus === 'MATCH'
    ) {
      profile.isHighRisk = true;
      profile.riskLevel = RiskLevel.CRITICAL;
      profile.nextReviewDate = new Date(); // Immediate review needed
    }

    return this.complianceProfileRepository.save(profile);
  }

  async incrementVolume(
    userId: string,
    amount: string,
    period: 'daily' | 'monthly' | 'annual',
  ): Promise<void> {
    await this.complianceProfileRepository.incrementVolumeUsed(
      userId,
      amount,
      period,
    );
  }

  async checkTransactionLimits(
    userId: string,
    amount: string,
  ): Promise<{
    allowed: boolean;
    reason?: string;
    dailyRemaining?: string;
    monthlyRemaining?: string;
    singleAllowed?: boolean;
  }> {
    const profile = await this.getProfileByUserId(userId);

    // Check single transaction limit
    const singleLimit = BigInt(Math.trunc(Number(profile.singleTransactionLimit || '0')));
    const amountBi = BigInt(Math.trunc(Number(amount)));

    if (amountBi > singleLimit) {
      return {
        allowed: false,
        reason: `Amount exceeds single transaction limit of ${profile.singleTransactionLimit}`,
        singleAllowed: false,
      };
    }

    // Check daily limit
    const dailyUsed = BigInt(Math.trunc(Number(profile.dailyVolumeUsed || '0')));
    const dailyLimit = BigInt(Math.trunc(Number(profile.dailyTransactionLimit || '0')));
    const dailyRemaining = dailyLimit - dailyUsed - amountBi;

    if (dailyRemaining < 0) {
      return {
        allowed: false,
        reason: `Daily transaction limit exceeded`,
        dailyRemaining: dailyRemaining.toString(),
      };
    }

    // Check monthly limit
    const monthlyUsed = BigInt(Math.trunc(Number(profile.monthlyVolumeUsed || '0')));
    const monthlyLimit = BigInt(Math.trunc(Number(profile.monthlyTransactionLimit || '0')));
    const monthlyRemaining = monthlyLimit - monthlyUsed - amountBi;

    if (monthlyRemaining < 0) {
      return {
        allowed: false,
        reason: `Monthly transaction limit exceeded`,
        monthlyRemaining: monthlyRemaining.toString(),
      };
    }

    return {
      allowed: true,
      dailyRemaining: dailyRemaining.toString(),
      monthlyRemaining: monthlyRemaining.toString(),
      singleAllowed: true,
    };
  }

  async getHighRiskProfiles(): Promise<ComplianceProfileEntity[]> {
    return this.complianceProfileRepository.findHighRiskProfiles();
  }

  async getProfilesRequiringReview(): Promise<ComplianceProfileEntity[]> {
    return this.complianceProfileRepository.findRequiringReview();
  }

  async getProfilesByTier(
    tier: ComplianceTier,
  ): Promise<ComplianceProfileEntity[]> {
    return this.complianceProfileRepository.findByTier(tier);
  }

  async getProfilesByRiskLevel(
    riskLevel: RiskLevel,
  ): Promise<ComplianceProfileEntity[]> {
    return this.complianceProfileRepository.findByRiskLevel(riskLevel);
  }

  async scheduleReview(
    userId: string,
    reviewDate: Date,
    notes?: string,
  ): Promise<ComplianceProfileEntity> {
    const profile = await this.getProfileByUserId(userId);

    profile.nextReviewDate = reviewDate;
    if (notes) {
      profile.reviewNotes = notes;
    }

    return this.complianceProfileRepository.save(profile);
  }

  async addRestriction(
    userId: string,
    reason: string,
  ): Promise<ComplianceProfileEntity> {
    const profile = await this.getProfileByUserId(userId);

    profile.isHighRisk = true;
    profile.restrictionReason = reason;
    profile.riskLevel = RiskLevel.HIGH;

    return this.complianceProfileRepository.save(profile);
  }

  async removeRestriction(userId: string): Promise<ComplianceProfileEntity> {
    const profile = await this.getProfileByUserId(userId);

    profile.isHighRisk = false;
    profile.restrictionReason = '';

    return this.complianceProfileRepository.save(profile);
  }
}
