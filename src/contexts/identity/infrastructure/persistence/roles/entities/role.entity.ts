import { BaseEntity } from 'src/common/base/base.entity';
import { UserRole } from 'src/common/enums';
import { RoleScope } from 'src/common/enums/role-scope';
import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';

/**
 * RoleEntity - RBAC for Fintech Platform
 *
 * Features:
 * - Flexible JSONB permissions for resource/action model
 * - Role hierarchy support
 * - Scope-based access (global vs user-scoped)
 * - System role protection
 * - Permission versioning for cache invalidation
 */
@Entity('roles')
@Index(['name'], { unique: true })
@Index(['scope'])
@Index(['isActive'])
@Index(['createdAt'])
export class RoleEntity extends BaseEntity {
  @Column({ unique: true })
  name: UserRole;

  @Column({ nullable: true, name: 'display_name' })
  displayName: string;

  @Column({ nullable: true })
  description: string;

  /**
   * Permissions in JSONB format
   * Structure: [{ resource: 'wallets', action: 'create' }, ...]
   */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  permissions: RolePermission[];

  /**
   * Role scope: GLOBAL (platform-wide) or USER (user-specific)
   */
  @Column({
    type: 'enum',
    enum: RoleScope,
    default: RoleScope.USER,
  })
  scope: RoleScope;

  /**
   * Role priority level (higher = more privileged)
   */
  @Column({ default: 0, name: 'role_level' })
  roleLevel: number;

  /**
   * Whether role is active
   */
  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  /**
   * System roles cannot be deleted (SUPERADMIN, ADMIN, etc.)
   */
  @Column({ default: false, name: 'is_system_role' })
  isSystemRole: boolean;

  /**
   * Default role assigned to new users
   */
  @Column({ default: false, name: 'is_default' })
  isDefault: boolean;

  /**
   * Role category for organization
   */
  @Column({ nullable: true })
  category: string;

  /**
   * Parent role for hierarchy/inheritance
   */
  @Column({ nullable: true, name: 'parent_role_id' })
  parentRoleId: string;

  @ManyToOne(() => RoleEntity, { nullable: true })
  @JoinColumn({ name: 'parent_role_id' })
  parentRole: RoleEntity;

  /**
   * Permission version for cache invalidation
   */
  @Column({ type: 'bigint', nullable: true, name: 'permissions_version' })
  permissionsVersion: number;

  /**
   * Permission hash for integrity verification
   */
  @Column({ nullable: true, name: 'permissions_hash' })
  permissionsHash: string;
}

/**
 * Permission structure for RBAC
 */
export interface RolePermission {
  resource: string; // e.g., 'wallets', 'transactions', 'fx'
  action: string; // e.g., 'create', 'read', 'update', 'delete'
  conditions?: Record<string, any>; // Optional conditions
  fields?: string[]; // Field-level restrictions
}
