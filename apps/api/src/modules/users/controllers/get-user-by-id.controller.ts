import { Controller, Get } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { BindModel } from '@api/decorators/bind-model.decorator';

@Controller('users')
export class GetUserByIdController {
  @Get(':id')
  findOne(@BindModel(User) user: User) {
    return user;
  }
}
