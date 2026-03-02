import { RoleEntity } from 'src/contexts/identity/infrastructure/persistence/roles/entities/role.entity';
import { PermissionDomain } from './permission.domain';

export class RoleDomain {
  constructor(private readonly role: RoleEntity) {}

  can(resource: string, action: string): boolean {
    return PermissionDomain.hasPermission(
      this.role.permissions,
      resource,
      action,
    );
  }

  isPrivileged(): boolean {
    return this.role.roleLevel > 0;
  }
}
