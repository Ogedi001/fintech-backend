import { Module } from '@nestjs/common';
import { WalletsModule } from '../wallets/wallets.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { FxModule } from '../fx/fx.module';
import { AccountsModule } from '../accounts/accounts.module';
import { LedgerModule } from '../ledger/ledger.module';
import { SettlementsModule } from '../settlements/settlements.module';
import { FinanceApplicationService } from './application/finance.application.service';
import { FinancePolicyDomain } from './domain/finance-policy.domain';
import { WalletsController } from '../wallets/controllers/wallets.controller';

@Module({
  imports: [
    WalletsModule,
    TransactionsModule,
    FxModule,
    AccountsModule,
    LedgerModule,
    SettlementsModule,
  ],
  controllers: [WalletsController],
  providers: [FinancePolicyDomain, FinanceApplicationService],
  exports: [
    WalletsModule,
    TransactionsModule,
    FxModule,
    AccountsModule,
    LedgerModule,
    SettlementsModule,
    FinanceApplicationService,
  ],
})
export class FinanceModule {}
