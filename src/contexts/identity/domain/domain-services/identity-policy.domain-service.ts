import { Injectable } from '@nestjs/common';
import { BadRequestException } from 'src/common/exceptions';
import { ErrorCodes } from 'src/common/constants/error-codes';

@Injectable()
export class IdentityPolicyDomainService {
  normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  validateEmailFormat(email: string): void {
    const normalized = this.normalizeEmail(email);
    const simpleEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!simpleEmailRegex.test(normalized)) {
      throw new BadRequestException(
        ErrorCodes.INVALID_EMAIL,
        'Invalid email format',
      );
    }
  }
}
