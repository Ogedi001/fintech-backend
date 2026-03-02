import { Inject, Injectable } from '@nestjs/common';
import type { IUserRepository } from '../repositories/user.repository.interface';
import { UserDomain } from 'src/contexts/identity/domain/users/user.domain';
import { UserEntity } from '../entities/user.entity';
import { NotFoundException } from 'src/common/exceptions';
import { ErrorCodes } from 'src/common/constants/error-codes';
import type { IRoleRepository } from 'src/contexts/identity/infrastructure/persistence/roles/repositories/role.repository.interface';
import { ConflictException } from 'src/common/exceptions/conflict.exception';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Injectable()
export class UsersService {
  constructor(
    private readonly userDomain: UserDomain,
    @Inject(ProviderTokens.IUserRepository)
    private readonly userRepository: IUserRepository,
    @Inject(ProviderTokens.IRoleRepository)
    private readonly roleRepository: IRoleRepository,
  ) {}

  findByEmail(email: string): Promise<UserEntity | null> {
    return this.userRepository.findByEmail(email);
  }

  findById(id: string): Promise<UserEntity | null> {
    return this.userRepository.findById(id);
  }

  async findAll(): Promise<UserEntity[]> {
    return this.userRepository.findAll();
  }

  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    const defaultRole = await this.roleRepository.findDefaultRole();
    if (!defaultRole) {
      throw new ConflictException(
        ErrorCodes.CONFIGURATION_ERROR,
        'No default role is configured in the roles table',
      );
    }

    const userData: Partial<UserEntity> = {
      ...data,
      roleId: data.roleId ?? defaultRole.id,
      role: (data.role as UserEntity['role']) ?? defaultRole,
    };

    const user = this.userDomain.createUser(userData);
    return this.userRepository.save(user);
  }

  async markVerified(userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException(ErrorCodes.USER_NOT_FOUND, 'user not found');
    }
    user.isVerified = true;
    await this.userRepository.save(user);
  }
}
