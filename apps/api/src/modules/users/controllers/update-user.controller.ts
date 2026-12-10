import { Controller, Patch, Body, Request, UseGuards } from '@nestjs/common';
import { UpdateUserRequest } from '@api/modules/users/requests/update-user.request';
import { UserResponseDto } from '@common/domains/users/dto/response/user-response.dto';
import { User } from '@common/domains/users/domain/user.entity';
import { UpdateUserAction } from '@common/domains/users/actions/update-user.action';
import { BindModel } from '@api/decorators/bind-model.decorator';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

@Controller('users')
export class UpdateUserController {
  constructor(private readonly updateUserAction: UpdateUserAction) {}

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async handle(
    @Request() req: AuthenticatedRequest,
    @BindModel(User) user: User,
    @Body() request: UpdateUserRequest,
  ): Promise<UserResponseDto> {
    const updatedUser = await this.updateUserAction.execute(
      req.user,
      user,
      request.toDto(),
    );

    return new UserResponseDto(updatedUser);
  }
}
