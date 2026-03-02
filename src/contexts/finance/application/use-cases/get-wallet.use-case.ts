import { Inject, Injectable } from '@nestjs/common';
import { FINANCE_TOKENS } from '../ports/tokens';
import type { FinanceFacadePort } from '../ports/finance-facade.port';

@Injectable()
export class GetWalletUseCase {
  constructor(
    @Inject(FINANCE_TOKENS.FACADE)
    private readonly facade: FinanceFacadePort,
  ) {}

  execute(userId: string) {
    return this.facade.getMyWallet(userId);
  }
}
