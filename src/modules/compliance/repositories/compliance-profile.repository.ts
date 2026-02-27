import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { ComplianceProfileEntity } from '../entities/compliance-profile.entity';
import { IComplianceProfileRepository } from './compliance-profile.repository.interface';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';

@Injectable()
export class ComplianceProfileRepository implements IComplianceProfileRepository {
  constructor(
    @InjectRepository(ComplianceProfileEntity)
    private readonly repo: Repository<ComplianceProfileEntity>,
  ) {}

  create(data: DeepPartial<ComplianceProfileEntity>): ComplianceProfileEntity {
    return this.repo.create(data);
  }

  async findById(id: string): Promise<ComplianceProfileEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByUserId(userId: string): Promise<ComplianceProfileEntity | null> {
    return this.repo.findOne({ where: { userId } });
  }

  async findAll(): Promise<ComplianceProfileEntity[]> {
    return this.repo.find();
  }

  async save(
    profile: ComplianceProfileEntity,
  ): Promise<ComplianceProfileEntity> {
    return this.repo.save(profile);
  }

  async findByTier(tier: ComplianceTier): Promise<ComplianceProfileEntity[]> {
    return this.repo.find({ where: { tier } });
  }

  async findByRiskLevel(
    riskLevel: RiskLevel,
  ): Promise<ComplianceProfileEntity[]> {
    return this.repo.find({ where: { riskLevel } });
  }

  async findHighRiskProfiles(): Promise<ComplianceProfileEntity[]> {
    return this.repo
      .createQueryBuilder('profile')
      .where('profile.isHighRisk = :isHighRisk', { isHighRisk: true })
      .orWhere('profile.riskLevel = :highLevel', {
        highLevel: RiskLevel.HIGH,
      })
      .orWhere('profile.riskLevel = :criticalLevel', {
        criticalLevel: RiskLevel.CRITICAL,
      })
      .getMany();
  }

  async findRequiringReview(): Promise<ComplianceProfileEntity[]> {
    return this.repo
      .createQueryBuilder('profile')
      .where('profile.nextReviewDate <= :now', { now: new Date() })
      .getMany();
  }

  async findPendingKycVerification(): Promise<ComplianceProfileEntity[]> {
    return this.repo
      .createQueryBuilder('profile')
      .where('profile.isIdentityVerified = :isVerified', { isVerified: false })
      .andWhere('profile.bvn IS NOT NULL OR profile.nin IS NOT NULL')
      .getMany();
  }

  async updateTier(userId: string, tier: ComplianceTier): Promise<void> {
    await this.repo.update({ userId }, { tier });
  }

  async updateRiskLevel(userId: string, riskLevel: RiskLevel): Promise<void> {
    await this.repo.update(
      { userId },
      {
        riskLevel,
        isHighRisk:
          riskLevel === RiskLevel.HIGH || riskLevel === RiskLevel.CRITICAL,
      },
    );
  }

  async updateLimits(
    userId: string,
    limits: {
      dailyLimit?: string;
      monthlyLimit?: string;
      singleLimit?: string;
    },
  ): Promise<void> {
    const updateData: Partial<ComplianceProfileEntity> = {};

    if (limits.dailyLimit !== undefined) {
      updateData.dailyTransactionLimit = limits.dailyLimit;
    }
    if (limits.monthlyLimit !== undefined) {
      updateData.monthlyTransactionLimit = limits.monthlyLimit;
    }
    if (limits.singleLimit !== undefined) {
      updateData.singleTransactionLimit = limits.singleLimit;
    }

    await this.repo.update({ userId }, updateData);
  }

  async incrementVolumeUsed(
    userId: string,
    amount: string,
    period: 'daily' | 'monthly' | 'annual',
  ): Promise<void> {
    const profile = await this.findByUserId(userId);
    if (!profile) return;

    const delta = Number(amount);
    if (period === 'daily') {
      profile.dailyVolumeUsed = (
        Number(profile.dailyVolumeUsed || '0') + delta
      ).toFixed(2);
    } else if (period === 'monthly') {
      profile.monthlyVolumeUsed = (
        Number(profile.monthlyVolumeUsed || '0') + delta
      ).toFixed(2);
    } else {
      profile.annualVolumeUsed = (
        Number(profile.annualVolumeUsed || '0') + delta
      ).toFixed(2);
    }

    await this.repo.save(profile);
  }
}
