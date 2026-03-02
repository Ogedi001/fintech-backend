import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleEntity } from '../entities/role.entity';
import { BaseRepository } from 'src/common/base/base.repository';
import { UserRole } from 'src/common/enums/user-role.enum';
import { IRoleRepository } from './role.repository.interface';

@Injectable()
export class RoleRepository
  extends BaseRepository<RoleEntity>
  implements IRoleRepository
{
  constructor(
    @InjectRepository(RoleEntity)
    private roleRepository: Repository<RoleEntity>,
  ) {
    super(roleRepository);
  }

  async findByName(name: UserRole): Promise<RoleEntity | null> {
    return this.roleRepository.findOne({
      where: { name },
    });
  }

  async findDefaultRole(): Promise<RoleEntity | null> {
    return this.roleRepository
      .createQueryBuilder('role')
      .where('role.isDefault = :isDefault', { isDefault: true })
      .orWhere('role.name = :userRole', { userRole: UserRole.USER })
      .orderBy(
        `CASE
          WHEN role.name = :userRole THEN 0
          WHEN role.isDefault = true THEN 1
          ELSE 2
        END`,
        'ASC',
      )
      .setParameter('userRole', UserRole.USER)
      .getOne();
  }
}
