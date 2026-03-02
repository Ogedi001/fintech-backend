import { Module } from '@nestjs/common';
import { AuthModule } from 'src/contexts/identity/infrastructure/auth/auth.module';
import { UsersModule } from 'src/contexts/identity/infrastructure/persistence/users/users.module';
import { RolesModule } from 'src/contexts/identity/infrastructure/persistence/roles/roles.module';
import { AuthController } from './presentation/http/controllers/auth.controller';
import { UsersController } from './presentation/http/controllers/users.controller';
import { IDENTITY_TOKENS } from './application/ports/tokens';
import { IdentityPolicyDomainService } from './domain/domain-services/identity-policy.domain-service';
import { AuthFacadeAdapter } from './infrastructure/adapters/auth-facade.adapter';
import { UserQueryAdapter } from './infrastructure/adapters/user-query.adapter';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { VerifyAccountUseCase } from './application/use-cases/verify-account.use-case';
import { ResendVerificationUseCase } from './application/use-cases/resend-verification.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { GetCurrentUserProfileUseCase } from './application/use-cases/get-current-user-profile.use-case';
import { ListUsersUseCase } from './application/use-cases/list-users.use-case';

@Module({
  imports: [RolesModule, UsersModule, AuthModule],
  controllers: [AuthController, UsersController],
  providers: [
    IdentityPolicyDomainService,
    RegisterUserUseCase,
    VerifyAccountUseCase,
    ResendVerificationUseCase,
    LoginUseCase,
    GetCurrentUserProfileUseCase,
    ListUsersUseCase,
    {
      provide: IDENTITY_TOKENS.AUTH_FACADE,
      useClass: AuthFacadeAdapter,
    },
    {
      provide: IDENTITY_TOKENS.USER_QUERY,
      useClass: UserQueryAdapter,
    },
  ],
})
export class IdentityContextModule {}
