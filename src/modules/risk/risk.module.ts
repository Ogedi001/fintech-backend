import { Module } from '@nestjs/common';
import { ComplianceModule } from '../compliance/compliance.module';
import { RiskApplicationService } from './application/risk.application.service';
import { RiskPolicyDomain } from './domain/risk-policy.domain';
import { ComplianceController } from '../compliance/controllers/compliance.controller';

@Module({
  imports: [ComplianceModule],
  controllers: [ComplianceController],
  providers: [RiskPolicyDomain, RiskApplicationService],
  exports: [ComplianceModule, RiskApplicationService],
})
export class RiskModule {}
