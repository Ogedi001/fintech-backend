import { Module } from '@nestjs/common';
import { WalletsModule } from 'src/contexts/finance/infrastructure/persistence/wallets/wallets.module';
import { FINANCE_TOKENS } from './application/ports/tokens';
import { FinanceFacadeAdapter } from './infrastructure/adapters/finance-facade.adapter';
import { FinancePolicyDomainService } from './domain/domain-services/finance-policy.domain-service';
import { GetWalletUseCase } from './application/use-cases/get-wallet.use-case';
import { GetWalletBalanceUseCase } from './application/use-cases/get-wallet-balance.use-case';
import { FundWalletUseCase } from './application/use-cases/fund-wallet.use-case';
import { WithdrawWalletUseCase } from './application/use-cases/withdraw-wallet.use-case';
import { ConvertQuoteUseCase } from './application/use-cases/convert-quote.use-case';
import { TradeWalletUseCase } from './application/use-cases/trade-wallet.use-case';
import { TransferWalletUseCase } from './application/use-cases/transfer-wallet.use-case';
import { WalletsController } from './presentation/http/controllers/wallets.controller';

@Module({
  imports: [WalletsModule],
  controllers: [WalletsController],
  providers: [
    FinancePolicyDomainService,
    GetWalletUseCase,
    GetWalletBalanceUseCase,
    FundWalletUseCase,
    WithdrawWalletUseCase,
    ConvertQuoteUseCase,
    TradeWalletUseCase,
    TransferWalletUseCase,
    {
      provide: FINANCE_TOKENS.FACADE,
      useClass: FinanceFacadeAdapter,
    },
  ],
})
export class FinanceContextModule {}
