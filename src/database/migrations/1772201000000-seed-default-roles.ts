import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedDefaultRoles1772201000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasRolesTable = await queryRunner.hasTable('roles');
    if (!hasRolesTable) {
      return;
    }

    await queryRunner.query(`
      WITH role_seed(name, display_name, description, scope, role_level, is_default, category) AS (
        VALUES
          ('USER', 'User', 'Default platform user role', 'USER', 0, true, 'system'),
          ('SUPPORT', 'Support', 'Customer support role', 'GLOBAL', 40, false, 'system'),
          ('OPS', 'Operations', 'Platform operations role', 'GLOBAL', 50, false, 'system'),
          ('COMPLIANCE', 'Compliance', 'Compliance oversight role', 'GLOBAL', 60, false, 'system'),
          ('COMPLIANCE_OFFICER', 'Compliance Officer', 'Compliance officer role', 'GLOBAL', 65, false, 'system'),
          ('ADMIN', 'Administrator', 'Platform administrator role', 'GLOBAL', 100, false, 'system')
      )
      INSERT INTO roles (
        id,
        name,
        display_name,
        description,
        permissions,
        scope,
        role_level,
        is_active,
        is_system_role,
        is_default,
        category,
        created_at,
        updated_at,
        version
      )
      SELECT
        (
          substr(md5('role-' || rs.name), 1, 8) || '-' ||
          substr(md5('role-' || rs.name), 9, 4) || '-' ||
          substr(md5('role-' || rs.name), 13, 4) || '-' ||
          substr(md5('role-' || rs.name), 17, 4) || '-' ||
          substr(md5('role-' || rs.name), 21, 12)
        )::uuid AS id,
        rs.name,
        rs.display_name,
        rs.description,
        '[]'::jsonb,
        rs.scope,
        rs.role_level,
        true,
        true,
        rs.is_default,
        rs.category,
        NOW(),
        NOW(),
        1
      FROM role_seed rs
      ON CONFLICT (name) DO UPDATE
      SET
        updated_at = NOW(),
        is_active = true,
        is_system_role = true,
        display_name = COALESCE(roles.display_name, EXCLUDED.display_name),
        description = COALESCE(roles.description, EXCLUDED.description),
        category = COALESCE(roles.category, EXCLUDED.category),
        is_default = CASE
          WHEN roles.name = 'USER' THEN true
          ELSE roles.is_default
        END;
    `);

    await queryRunner.query(`
      UPDATE roles
      SET is_default = true,
          is_active = true,
          updated_at = NOW()
      WHERE name = 'USER';
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasRolesTable = await queryRunner.hasTable('roles');
    if (!hasRolesTable) {
      return;
    }

    await queryRunner.query(`
      UPDATE roles
      SET is_default = false,
          updated_at = NOW()
      WHERE name = 'USER'
        AND category = 'system';
    `);
  }
}
