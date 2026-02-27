import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleEntity } from './entities/role.entity';
import { RoleRepository } from './repositories/role.repository';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Module({
  imports: [TypeOrmModule.forFeature([RoleEntity])],
  providers: [
    RoleRepository,
    {
      provide: ProviderTokens.IRoleRepository,
      useClass: RoleRepository,
    },
  ],
  exports: [ProviderTokens.IRoleRepository, RoleRepository],
})
export class RolesModule {}
