import { Injectable } from '@nestjs/common';
import { BadRequestException } from 'src/common/exceptions';
import { ErrorCodes } from 'src/common/constants/error-codes';

@Injectable()
export class RiskPolicyDomainService {
  validateAmount(amount: string): void {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new BadRequestException(
        ErrorCodes.INVALID_AMOUNT,
        'Amount must be a positive number',
      );
    }
  }
}
