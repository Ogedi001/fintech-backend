import { Inject, Injectable } from '@nestjs/common';
import type { AuthFacadePort } from '../ports/auth-facade.port';
import { IDENTITY_TOKENS } from '../ports/tokens';
import { IdentityPolicyDomainService } from '../../domain/domain-services/identity-policy.domain-service';

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject(IDENTITY_TOKENS.AUTH_FACADE)
    private readonly authFacade: AuthFacadePort,
    private readonly identityPolicy: IdentityPolicyDomainService,
  ) {}

  execute(email: string, password: string) {
    this.identityPolicy.validateEmailFormat(email);
    return this.authFacade.register(
      this.identityPolicy.normalizeEmail(email),
      password,
    );
  }
}
