import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { UserResponseDto } from '@common/domains/users/dto/response/user-response.dto';
import { BindModel } from '@api/decorators/bind-model.decorator';
import { ShowUserAction } from '@common/domains/users/actions/show-user.action';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

@Controller('users')
export class GetUserByIdController {
  constructor(private readonly showUserAction: ShowUserAction) {}

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  handle(
    @Request() req: AuthenticatedRequest,
    @BindModel(User) user: User,
  ): UserResponseDto {
    return new UserResponseDto(this.showUserAction.execute(req.user, user));
  }
}
