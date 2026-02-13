import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComplianceProfileEntity } from './entities/compliance-profile.entity';
import { ComplianceProfileRepository } from './repositories/compliance-profile.repository';
import { ComplianceService } from './services/compliance.service';
import { ComplianceController } from './controllers/compliance.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ComplianceProfileEntity])],
  controllers: [ComplianceController],
  providers: [ComplianceProfileRepository, ComplianceService],
  exports: [ComplianceService, ComplianceProfileRepository],
})
export class ComplianceModule {}
