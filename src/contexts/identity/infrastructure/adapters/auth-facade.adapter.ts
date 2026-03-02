import { Injectable } from '@nestjs/common';
import { AuthFacadePort } from '../../application/ports/auth-facade.port';
import { AuthService } from 'src/contexts/identity/infrastructure/auth/services/auth.service';

@Injectable()
export class AuthFacadeAdapter implements AuthFacadePort {
  constructor(private readonly authService: AuthService) {}

  register(email: string, password: string) {
    return this.authService.register(email, password);
  }

  verifyAccount(email: string, otp: string) {
    return this.authService.verifyAccount(email, otp);
  }

  resendVerification(email: string) {
    return this.authService.resendVerification(email);
  }

  login(email: string, password: string) {
    return this.authService.login(email, password);
  }
}
