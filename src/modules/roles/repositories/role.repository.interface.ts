import { UserRole } from 'src/common/enums/user-role.enum';
import { RoleEntity } from '../entities/role.entity';

export interface IRoleRepository {
  findByName(name: UserRole): Promise<RoleEntity | null>;
  findDefaultRole(): Promise<RoleEntity | null>;
}
