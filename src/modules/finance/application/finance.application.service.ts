import { Injectable } from '@nestjs/common';
import { WalletsService } from 'src/modules/wallets/services/wallets.service';
import { FxCalculationService } from 'src/modules/fx/services/fx-calculation.service';
import { Currency } from 'src/common/enums/currency.enum';
import { FinancePolicyDomain } from '../domain/finance-policy.domain';

@Injectable()
export class FinanceApplicationService {
  constructor(
    private readonly walletsService: WalletsService,
    private readonly fxCalculationService: FxCalculationService,
    private readonly financePolicyDomain: FinancePolicyDomain,
  ) {}

  getMyWallet(userId: string) {
    return this.walletsService.getMyWallet(userId);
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
    this.financePolicyDomain.validateAmount(amount);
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
    this.financePolicyDomain.validateAmount(amount);
    return this.walletsService.withdrawWallet(
      userId,
      currency,
      amount,
      idempotencyKey,
    );
  }

  convert(from: Currency, to: Currency, amount: string) {
    this.financePolicyDomain.validateAmount(amount);
    this.financePolicyDomain.validateConversionPair(from, to);
    return this.fxCalculationService.convert(from, to, amount);
  }

  trade(
    userId: string,
    fromCurrency: Currency,
    toCurrency: Currency,
    amount: string,
    idempotencyKey: string,
  ) {
    this.financePolicyDomain.validateAmount(amount);
    this.financePolicyDomain.validateConversionPair(fromCurrency, toCurrency);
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
    this.financePolicyDomain.validateAmount(amount);
    return this.walletsService.transfer(
      senderUserId,
      receiverUserId,
      currency,
      amount,
      idempotencyKey,
    );
  }
}
