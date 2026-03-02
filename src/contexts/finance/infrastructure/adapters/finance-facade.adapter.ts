import { Injectable } from '@nestjs/common';
import { Currency } from 'src/common/enums/currency.enum';
import { FxCalculationService } from 'src/contexts/finance/infrastructure/persistence/fx/services/fx-calculation.service';
import { WalletsService } from 'src/contexts/finance/infrastructure/persistence/wallets/services/wallets.service';
import { FinanceFacadePort } from '../../application/ports/finance-facade.port';

@Injectable()
export class FinanceFacadeAdapter implements FinanceFacadePort {
  constructor(
    private readonly walletsService: WalletsService,
    private readonly fxCalculationService: FxCalculationService,
  ) {}

  getMyWallet(userId: string) {
    return this.walletsService.getMyWallet(userId);
  }

  getRates(base: Currency): Promise<Record<string, number>> {
    // TODO: Implement when fx service is properly integrated
    throw new Error('Not yet implemented');
  }

  listTransactions(userId: string): Promise<any[]> {
    // TODO: Implement when transactions service is properly integrated
    throw new Error('Not yet implemented');
  }

  getTransactionById(transactionId: string, viewer: any): Promise<any> {
    // TODO: Implement when transactions service is properly integrated
    throw new Error('Not yet implemented');
  }

  getBalance(userId: string, currency: Currency) {
    return this.walletsService.getBalanceReadOnly(userId, currency);
  }

  fundWallet(
    userId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ) {
    return this.walletsService.fundWallet(
      userId,
      currency,
      amount,
      idempotencyKey,
    );
  }

  withdrawWallet(
    userId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ) {
    return this.walletsService.withdrawWallet(
      userId,
      currency,
      amount,
      idempotencyKey,
    );
  }

  convert(from: Currency, to: Currency, amount: string) {
    return this.fxCalculationService.convert(from, to, amount);
  }

  trade(
    userId: string,
    fromCurrency: Currency,
    toCurrency: Currency,
    amount: string,
    idempotencyKey: string,
  ) {
    return this.walletsService.trade(
      userId,
      fromCurrency,
      toCurrency,
      amount,
      idempotencyKey,
    );
  }

  transfer(
    senderUserId: string,
    receiverUserId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ) {
    return this.walletsService.transfer(
      senderUserId,
      receiverUserId,
      currency,
      amount,
      idempotencyKey,
    );
  }
}
