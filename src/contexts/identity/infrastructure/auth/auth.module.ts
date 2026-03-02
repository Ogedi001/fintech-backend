// src/contexts/identity/infrastructure/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { UsersModule } from '../persistence/users/users.module';
import { NotificationsModule } from 'src/contexts/communication/infrastructure/notifications/notifications.module';
import { TokenService } from './services/token.service';

import { JwtStrategy } from './strategies/jwt.strategy';
import { WalletsModule } from 'src/contexts/finance/infrastructure/persistence/wallets/wallets.module';

@Module({
  imports: [UsersModule, NotificationsModule, WalletsModule],
  providers: [AuthService, JwtStrategy, TokenService],
  exports: [AuthService, TokenService],
})
export class AuthModule {}
