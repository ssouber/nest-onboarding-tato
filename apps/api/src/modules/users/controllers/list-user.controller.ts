import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { UserResponseDto } from '@common/domains/users/dto/response/user-response.dto';
import { ListUserAction } from '@/common/domains/users/actions/list-user.action';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { RolesGuard } from '@api/guards/roles.guard';
import { Roles } from '@api/decorators/roles.decorator';
import { Role } from '@common/domains/users/domain/role.enum';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

@Controller('users')
export class ListUserController {
  constructor(private readonly listUserAction: ListUserAction) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Get()
  async handle(
    @Request() req: AuthenticatedRequest,
  ): Promise<UserResponseDto[]> {
    const users = await this.listUserAction.execute(req.user);

    return users.map((user) => new UserResponseDto(user));
  }
}
