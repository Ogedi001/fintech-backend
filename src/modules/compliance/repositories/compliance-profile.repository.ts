import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ComplianceProfileEntity } from '../entities/compliance-profile.entity';
import { IComplianceProfileRepository } from './compliance-profile.repository.interface';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';

@Injectable()
export class ComplianceProfileRepository
  extends Repository<ComplianceProfileEntity>
  implements IComplianceProfileRepository
{
  constructor(private dataSource: DataSource) {
    super(ComplianceProfileEntity, dataSource.createEntityManager());
  }

  async findById(id: string): Promise<ComplianceProfileEntity | null> {
    return this.findOne({ where: { id } });
  }

  async findByUserId(userId: string): Promise<ComplianceProfileEntity | null> {
    return this.findOne({ where: { userId } });
  }

  async findAll(): Promise<ComplianceProfileEntity[]> {
    return this.find();
  }

  async save(
    profile: ComplianceProfileEntity,
  ): Promise<ComplianceProfileEntity> {
    return this.save(profile);
  }

  async findByTier(tier: ComplianceTier): Promise<ComplianceProfileEntity[]> {
    return this.find({ where: { tier } });
  }

  async findByRiskLevel(
    riskLevel: RiskLevel,
  ): Promise<ComplianceProfileEntity[]> {
    return this.find({ where: { riskLevel } });
  }

  async findHighRiskProfiles(): Promise<ComplianceProfileEntity[]> {
    return this.createQueryBuilder('profile')
      .where('profile.isHighRisk = :isHighRisk', { isHighRisk: true })
      .orWhere('profile.riskLevel = :riskLevel', {
        riskLevel: RiskLevel.HIGH,
      })
      .orWhere('profile.riskLevel = :criticalLevel', {
        riskLevel: RiskLevel.CRITICAL,
      })
      .getMany();
  }

  async findRequiringReview(): Promise<ComplianceProfileEntity[]> {
    return this.createQueryBuilder('profile')
      .where('profile.nextReviewDate <= :now', { now: new Date() })
      .getMany();
  }

  async findPendingKycVerification(): Promise<ComplianceProfileEntity[]> {
    return this.createQueryBuilder('profile')
      .where('profile.isIdentityVerified = :isVerified', { isVerified: false })
      .andWhere('profile.bvn IS NOT NULL OR profile.nin IS NOT NULL')
      .getMany();
  }

  async updateTier(userId: string, tier: ComplianceTier): Promise<void> {
    await this.update({ userId }, { tier });
  }

  async updateRiskLevel(userId: string, riskLevel: RiskLevel): Promise<void> {
    await this.update(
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

    if (limits.dailyLimit) {
      updateData.dailyTransactionLimit = limits.dailyLimit;
    }
    if (limits.monthlyLimit) {
      updateData.monthlyTransactionLimit = limits.monthlyLimit;
    }
    if (limits.singleLimit) {
      updateData.singleTransactionLimit = limits.singleLimit;
    }

    await this.update({ userId }, updateData);
  }

  async incrementVolumeUsed(
    userId: string,
    amount: string,
    period: 'daily' | 'monthly' | 'annual',
  ): Promise<void> {
    const columnMap = {
      daily: 'dailyVolumeUsed',
      monthly: 'monthlyVolumeUsed',
      annual: 'annualVolumeUsed',
    };

    const column = columnMap[period];

    await this.increment(
      { userId },
      column as keyof ComplianceProfileEntity,
      amount,
    );
  }
}
