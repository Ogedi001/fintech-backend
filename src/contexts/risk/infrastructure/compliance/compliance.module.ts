import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComplianceProfileEntity } from './entities/compliance-profile.entity';
import { ComplianceProfileRepository } from './repositories/compliance-profile.repository';
import { ComplianceService } from './services/compliance.service';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Module({
  imports: [TypeOrmModule.forFeature([ComplianceProfileEntity])],
  providers: [
    ComplianceProfileRepository,
    {
      provide: ProviderTokens.IComplianceProfileRepository,
      useClass: ComplianceProfileRepository,
    },
    ComplianceService,
  ],
  exports: [ProviderTokens.IComplianceProfileRepository, ComplianceService],
})
export class ComplianceModule {}
