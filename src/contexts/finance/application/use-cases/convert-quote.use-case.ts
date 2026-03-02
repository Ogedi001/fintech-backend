import { Inject, Injectable } from '@nestjs/common';
import { Currency } from 'src/common/enums/currency.enum';
import { FINANCE_TOKENS } from '../ports/tokens';
import type { FinanceFacadePort } from '../ports/finance-facade.port';
import { FinancePolicyDomainService } from '../../domain/domain-services/finance-policy.domain-service';

@Injectable()
export class ConvertQuoteUseCase {
  constructor(
    @Inject(FINANCE_TOKENS.FACADE)
    private readonly facade: FinanceFacadePort,
    private readonly policy: FinancePolicyDomainService,
  ) {}

  execute(from: Currency, to: Currency, amount: string) {
    this.policy.validateAmount(amount);
    this.policy.validateConversionPair(from, to);
    return this.facade.convert(from, to, amount);
  }
}
