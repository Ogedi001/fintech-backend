// src/contexts/identity/infrastructure/persistence/users/users.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserEntity } from './entities/user.entity';
import { UserRepository } from './repositories/user.repository';
import { UserDomain } from 'src/contexts/identity/domain/users/user.domain';
import { UsersService } from './services/users.service';
import { RolesModule } from '../roles/roles.module';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity]), RolesModule],
  providers: [
    UserRepository,
    { provide: ProviderTokens.IUserRepository, useClass: UserRepository },
    UserDomain,
    UsersService,
  ],
  exports: [ProviderTokens.IUserRepository, UsersService],
})
export class UsersModule {}
