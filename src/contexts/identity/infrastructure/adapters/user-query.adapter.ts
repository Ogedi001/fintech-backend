import { Injectable } from '@nestjs/common';
import { UserQueryPort } from '../../application/ports/user-query.port';
import { UsersService } from 'src/contexts/identity/infrastructure/persistence/users/services/users.service';

@Injectable()
export class UserQueryAdapter implements UserQueryPort {
  constructor(private readonly usersService: UsersService) {}

  findById(userId: string) {
    return this.usersService.findById(userId);
  }

  findAll() {
    return this.usersService.findAll();
  }
}
