import { Controller, Patch, Body } from '@nestjs/common';
import { UpdateUserDto } from '@common/domains/users/dto/request/update-user.dto';
import { UserResponseDto } from '@common/domains/users/dto/response/user-response.dto';
import { User } from '@common/domains/users/domain/user.entity';
import { UpdateUserAction } from '@common/domains/users/actions/update-user.action';
import { BindModel } from '@api/decorators/bind-model.decorator';

@Controller('users')
export class UpdateUserController {
  constructor(private readonly updateUserAction: UpdateUserAction) {}

  @Patch(':id')
  async update(
    @BindModel(User) user: User,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const updatedUser = await this.updateUserAction.execute(
      user,
      updateUserDto,
    );

    return new UserResponseDto(updatedUser);
  }
}
