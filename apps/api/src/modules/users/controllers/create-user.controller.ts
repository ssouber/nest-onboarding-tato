import { Controller, Post, Body } from '@nestjs/common';
import { CreateUserDto } from '@common/domains/users/dto/create-user.dto';
import { CreateUserAction } from '@common/domains/users/actions/create-user.action';
import { User } from '@common/domains/users/domain/user.entity';

@Controller('users')
export class CreateUserController {
  constructor(private readonly createUserAction: CreateUserAction) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return await this.createUserAction.execute(createUserDto);
  }
}
