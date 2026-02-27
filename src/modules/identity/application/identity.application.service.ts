import { Injectable } from '@nestjs/common';
import { AuthService } from 'src/modules/auth/services/auth.service';
import { UsersService } from 'src/modules/users/services/users.service';
import { IdentityPolicyDomain } from '../domain/identity-policy.domain';

@Injectable()
export class IdentityApplicationService {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly identityPolicyDomain: IdentityPolicyDomain,
  ) {}

  async register(email: string, password: string) {
    this.identityPolicyDomain.validateEmailFormat(email);
    return this.authService.register(
      this.identityPolicyDomain.normalizeEmail(email),
      password,
    );
  }

  async verifyAccount(email: string, otp: string) {
    this.identityPolicyDomain.validateEmailFormat(email);
    return this.authService.verifyAccount(
      this.identityPolicyDomain.normalizeEmail(email),
      otp,
    );
  }

  async resendVerification(email: string) {
    this.identityPolicyDomain.validateEmailFormat(email);
    return this.authService.resendVerification(
      this.identityPolicyDomain.normalizeEmail(email),
    );
  }

  async login(email: string, password: string) {
    this.identityPolicyDomain.validateEmailFormat(email);
    return this.authService.login(
      this.identityPolicyDomain.normalizeEmail(email),
      password,
    );
  }

  async getUserById(userId: string) {
    return this.usersService.findById(userId);
  }

  async getAllUsers() {
    return this.usersService.findAll();
  }
}
