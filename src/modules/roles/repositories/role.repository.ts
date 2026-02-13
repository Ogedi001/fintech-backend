import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleEntity } from '../entities/role.entity';
import { BaseRepository } from 'src/common/base/base.repository';

@Injectable()
export class RoleRepository extends BaseRepository<RoleEntity> {
  constructor(
    @InjectRepository(RoleEntity)
    private roleRepository: Repository<RoleEntity>,
  ) {
    super(roleRepository);
  }

  async findByName(name: string): Promise<RoleEntity | null> {
    return this.roleRepository.findOne({
      where: { name },
    });
  }

  async findDefaultRoles(): Promise<RoleEntity[]> {
    return this.roleRepository.find({
      where: { name: 'USER' },
    });
  }
}
