import { UserEntity } from 'src/contexts/identity/infrastructure/persistence/users/entities/user.entity';

export interface UserQueryPort {
  findById(userId: string): Promise<UserEntity | null>;
  findAll(): Promise<UserEntity[]>;
}
