import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountEntity } from './entities/account.entity';
import { AccountBalanceEntity } from './entities/account-balance.entity';
import { AccountRepository } from './repositories/account.repository';
import { AccountService } from './services/account.service';
import { LedgerModule } from 'src/contexts/finance/infrastructure/persistence/ledger/ledger.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AccountEntity, AccountBalanceEntity]),
    LedgerModule,
  ],
  providers: [AccountRepository, AccountService],
  exports: [AccountRepository, AccountService],
})
export class AccountsModule {}
