import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';
import { UserEntity } from 'src/contexts/identity/infrastructure/persistence/users/entities/user.entity';
import { GetCurrentUserProfileUseCase } from 'src/contexts/identity/application/use-cases/get-current-user-profile.use-case';
import { ListUsersUseCase } from 'src/contexts/identity/application/use-cases/list-users.use-case';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsersController {
  constructor(
    private readonly getCurrentUserProfileUseCase: GetCurrentUserProfileUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Current user profile retrieved successfully' })
  async me(@CurrentUser() user: UserEntity) {
    const dbUser = await this.getCurrentUserProfileUseCase.execute(user.id);
    if (!dbUser) return null;

    const { passwordHash, ...safeUser } = dbUser;
    return safeUser;
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPPORT)
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'List of users retrieved successfully' })
  async findAll() {
    return this.listUsersUseCase.execute();
  }
}
