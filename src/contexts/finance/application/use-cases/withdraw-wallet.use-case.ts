import { Inject, Injectable } from '@nestjs/common';
import { Currency } from 'src/common/enums/currency.enum';
import { FINANCE_TOKENS } from '../ports/tokens';
import type { FinanceFacadePort } from '../ports/finance-facade.port';
import { FinancePolicyDomainService } from '../../domain/domain-services/finance-policy.domain-service';

@Injectable()
export class WithdrawWalletUseCase {
  constructor(
    @Inject(FINANCE_TOKENS.FACADE)
    private readonly facade: FinanceFacadePort,
    private readonly policy: FinancePolicyDomainService,
  ) {}

  execute(
    userId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ) {
    this.policy.validateAmount(amount);
    return this.facade.withdrawWallet(userId, currency, amount, idempotencyKey);
  }
}
