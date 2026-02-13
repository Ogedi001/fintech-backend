import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SettlementEntity } from '../entities/settlement.entity';
import { BaseRepository } from 'src/common/base/base.repository';
import { SettlementStatus } from 'src/common/enums/settlement-status.enum';
import { SettlementProvider } from 'src/common/enums/settlement-provider.enum';

@Injectable()
export class SettlementRepository extends BaseRepository<SettlementEntity> {
  constructor(
    @InjectRepository(SettlementEntity)
    private settlementRepository: Repository<SettlementEntity>,
  ) {
    super(settlementRepository);
  }

  async findByTransactionId(
    transactionId: string,
  ): Promise<SettlementEntity[]> {
    return this.settlementRepository.find({
      where: { transactionId },
    });
  }

  async findByExternalRef(
    externalRef: string,
    provider: SettlementProvider,
  ): Promise<SettlementEntity | null> {
    return this.settlementRepository.findOne({
      where: { externalRef, provider },
    });
  }

  async findPendingSettlements(
    skip = 0,
    take = 10,
  ): Promise<[SettlementEntity[], number]> {
    return this.settlementRepository.findAndCount({
      where: { status: SettlementStatus.INITIATED },
      order: { createdAt: 'ASC' },
      skip,
      take,
    });
  }

  async findByStatus(
    status: SettlementStatus,
    skip = 0,
    take = 10,
  ): Promise<[SettlementEntity[], number]> {
    return this.settlementRepository.findAndCount({
      where: { status },
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }

  async findFailedSettlements(
    skip = 0,
    take = 10,
  ): Promise<[SettlementEntity[], number]> {
    return this.settlementRepository.findAndCount({
      where: { status: SettlementStatus.FAILED },
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }

  async findSettlementsByProvider(
    provider: SettlementProvider,
    startDate: Date,
    endDate: Date,
  ): Promise<SettlementEntity[]> {
    return this.settlementRepository.find({
      where: {
        provider,
        createdAt: {
          $gte: startDate,
          $lte: endDate,
        },
      },
      order: { createdAt: 'DESC' },
    });
  }
}
