import { Inject, Injectable } from '@nestjs/common';
import type { AuthFacadePort } from '../ports/auth-facade.port';
import { IDENTITY_TOKENS } from '../ports/tokens';
import { IdentityPolicyDomainService } from '../../domain/domain-services/identity-policy.domain-service';

@Injectable()
export class VerifyAccountUseCase {
  constructor(
    @Inject(IDENTITY_TOKENS.AUTH_FACADE)
    private readonly authFacade: AuthFacadePort,
    private readonly identityPolicy: IdentityPolicyDomainService,
  ) {}

  execute(email: string, otp: string) {
    this.identityPolicy.validateEmailFormat(email);
    return this.authFacade.verifyAccount(
      this.identityPolicy.normalizeEmail(email),
      otp,
    );
  }
}
