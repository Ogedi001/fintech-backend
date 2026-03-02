import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WalletEntity } from './entities/wallet.entity';
import { WalletRepository } from './repositories/wallet.repository';
import { WalletDomain } from 'src/contexts/finance/domain/wallets/wallet.domain';
import { BalanceCalculator } from 'src/contexts/finance/domain/wallets/balance-calculator.domain';
import { FxModule } from '../fx/fx.module';
import { WalletsService } from './services/wallets.service';

import { TransactionsModule } from '../transactions/transactions.module';
import { UsersModule } from 'src/contexts/identity/infrastructure/persistence/users/users.module';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Module({
  imports: [
    TypeOrmModule.forFeature([WalletEntity]),
    FxModule,
    TransactionsModule,
    UsersModule,
  ],
  providers: [
    WalletRepository,
    {
      provide: ProviderTokens.IWalletRepository,
      useClass: WalletRepository,
    },
    WalletDomain,
    WalletsService,
    BalanceCalculator,
  ],
  exports: [ProviderTokens.IWalletRepository, WalletsService],
})
export class WalletsModule {}
