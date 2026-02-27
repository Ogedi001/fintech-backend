import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module';
import { PlatformModule } from './platform/platform.module';
import { IdentityModule } from './modules/identity/identity.module';
import { FinanceModule } from './modules/finance/finance.module';
import { RiskModule } from './modules/risk/risk.module';

@Module({
  imports: [CoreModule, PlatformModule, IdentityModule, FinanceModule, RiskModule],
})
export class AppModule {}
