import { Module } from '@nestjs/common';
import { ComplianceModule } from 'src/contexts/risk/infrastructure/compliance/compliance.module';
import { RISK_TOKENS } from './application/ports/tokens';
import { RiskPolicyDomainService } from './domain/services/risk-policy.domain-service';
import { ComplianceUseCase } from './application/use-cases/compliance.use-case';
import { RiskFacadeAdapter } from './infrastructure/adapters/risk-facade.adapter';
import { ComplianceController } from './presentation/http/controllers/compliance.controller';

@Module({
  imports: [ComplianceModule],
  controllers: [ComplianceController],
  providers: [
    RiskPolicyDomainService,
    ComplianceUseCase,
    {
      provide: RISK_TOKENS.FACADE,
      useClass: RiskFacadeAdapter,
    },
  ],
})
export class RiskContextModule {}
