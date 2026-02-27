import { RolePermission } from '../entities/role.entity';

export class PermissionDomain {
  static hasPermission(
    permissions: RolePermission[] | undefined,
    resource: string,
    action: string,
  ): boolean {
    if (!permissions?.length) return false;

    return permissions.some(
      (permission) =>
        permission.resource === resource && permission.action === action,
    );
  }
}
