import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { RolesModule } from '../roles/roles.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { IdentityApplicationService } from './application/identity.application.service';
import { IdentityPolicyDomain } from './domain/identity-policy.domain';
import { AuthController } from '../auth/controllers/auth.controller';
import { UsersController } from '../users/controllers/users.controller';

@Module({
  imports: [RolesModule, UsersModule, NotificationsModule, AuthModule],
  controllers: [AuthController, UsersController],
  providers: [IdentityPolicyDomain, IdentityApplicationService],
  exports: [
    RolesModule,
    UsersModule,
    NotificationsModule,
    AuthModule,
    IdentityApplicationService,
  ],
})
export class IdentityModule {}
