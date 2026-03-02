import { UserRole } from 'src/common/enums/user-role.enum';
import { ForbiddenException } from 'src/common/exceptions/forbidden.exception';
import { UserEntity } from 'src/contexts/identity/infrastructure/persistence/users/entities/user.entity';
import { RoleEntity } from 'src/contexts/identity/infrastructure/persistence/roles/entities/role.entity';

export class UserDomain {
  constructor(
    readonly id: string,
    readonly email: string,
    private isVerified: boolean,
    private role: UserRole,
  ) {}

  verifyEmail() {
    this.isVerified = true;
  }

  ensureAdmin() {
    if (this.role !== UserRole.ADMIN) {
      throw new ForbiddenException('', 'admin access required');
    }
  }

  canTrade(): boolean {
    return this.isVerified;
  }

  createUser(data: Partial<UserEntity>): UserEntity {
    const user = new UserEntity();
    user.email = data.email!;
    user.role = (data.role as RoleEntity | undefined) ?? user.role;
    user.roleId = data.roleId!;
    user.isVerified = false;
    user.passwordHash = data.passwordHash!;
    return user;
  }
}
