import { Inject, Injectable } from '@nestjs/common';
import type { UserQueryPort } from '../ports/user-query.port';
import { IDENTITY_TOKENS } from '../ports/tokens';

@Injectable()
export class ListUsersUseCase {
  constructor(
    @Inject(IDENTITY_TOKENS.USER_QUERY)
    private readonly userQuery: UserQueryPort,
  ) {}

  execute() {
    return this.userQuery.findAll();
  }
}
