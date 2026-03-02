import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module';
import { PlatformModule } from './platform/platform.module';
import { IdentityContextModule } from './contexts/identity/identity.module';
import { CommunicationContextModule } from './contexts/communication/communication.module';
import { FinanceContextModule } from './contexts/finance/finance.module';
import { RiskContextModule } from './contexts/risk/risk.module';

@Module({
  imports: [
    CoreModule,
    PlatformModule,
    IdentityContextModule,
    CommunicationContextModule,
    FinanceContextModule,
    RiskContextModule,
  ],
})
export class AppModule {}
