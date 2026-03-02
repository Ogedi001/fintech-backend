// src/contexts/finance/infrastructure/persistence/transactions/transactions.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionEntity } from './entities/transaction.entity';
import { TransactionRepository } from './repositories/transaction.repository';
import { TransactionDomain } from 'src/contexts/finance/domain/transactions/transaction.domain';
import { TransactionsController } from 'src/contexts/finance/presentation/http/controllers/transactions.controller';
import { TransactionsService } from './services/transactions.service';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Module({
  imports: [TypeOrmModule.forFeature([TransactionEntity])],
  controllers: [TransactionsController],
  providers: [
    TransactionsService,
    TransactionDomain,
    {
      provide: ProviderTokens.ITransactionRepository,
      useClass: TransactionRepository,
    },
  ],
  exports: [ProviderTokens.ITransactionRepository, TransactionsService],
})
export class TransactionsModule {}
