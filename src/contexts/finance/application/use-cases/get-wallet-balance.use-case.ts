import { Inject, Injectable } from '@nestjs/common';
import { FINANCE_TOKENS } from '../ports/tokens';
import type { FinanceFacadePort } from '../ports/finance-facade.port';
import { Currency } from 'src/common/enums/currency.enum';

@Injectable()
export class GetWalletBalanceUseCase {
  constructor(
    @Inject(FINANCE_TOKENS.FACADE)
    private readonly facade: FinanceFacadePort,
  ) {}

  execute(userId: string, currency: Currency) {
    return this.facade.getBalance(userId, currency);
  }
}
