import { Injectable } from '@nestjs/common';
import { BadRequestException } from 'src/common/exceptions';
import { ErrorCodes } from 'src/common/constants/error-codes';
import { Currency } from 'src/common/enums/currency.enum';

@Injectable()
export class FinancePolicyDomainService {
  validateAmount(amount: string): void {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new BadRequestException(
        ErrorCodes.INVALID_AMOUNT,
        'Amount must be a positive number',
      );
    }
  }

  validateConversionPair(from: Currency, to: Currency): void {
    if (from === to) {
      throw new BadRequestException(
        ErrorCodes.INVALID_CURRENCY,
        'Source and target currency cannot be the same',
      );
    }
  }
}
