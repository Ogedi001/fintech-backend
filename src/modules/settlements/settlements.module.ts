import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SettlementEntity } from './entities/settlement.entity';
import { SettlementRepository } from './repositories/settlement.repository';
import { SettlementService } from './services/settlement.service';

@Module({
  imports: [TypeOrmModule.forFeature([SettlementEntity])],
  providers: [SettlementRepository, SettlementService],
  exports: [SettlementRepository, SettlementService],
})
export class SettlementsModule {}
