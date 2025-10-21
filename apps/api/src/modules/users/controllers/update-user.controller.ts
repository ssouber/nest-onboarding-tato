import { Controller, Patch, Body } from '@nestjs/common';
import { UpdateUserDto } from '@common/domains/users/dto/update-user.dto';
import { User } from '@common/domains/users/domain/user.entity';
import { UpdateUserAction } from '@common/domains/users/actions/update-user.action';
import { BindModel } from '@api/decorators/bind-model.decorator';

@Controller('users')
export class UpdateUserController {
  constructor(private readonly updateUserAction: UpdateUserAction) {}

  @Patch(':id')
  update(@BindModel(User) user: User, @Body() updateUserDto: UpdateUserDto) {
    return this.updateUserAction.execute(user, updateUserDto);
  }
}
