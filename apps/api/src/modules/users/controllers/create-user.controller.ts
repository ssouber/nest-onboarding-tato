import { Controller, Post, Body } from '@nestjs/common';
import { CreateUserDto } from '@common/domains/users/dto/request/create-user.dto';
import { UserResponseDto } from '@common/domains/users/dto/response/user-response.dto';
import { CreateUserAction } from '@common/domains/users/actions/create-user.action';

@Controller('users')
export class CreateUserController {
  constructor(private readonly createUserAction: CreateUserAction) {}

  @Post()
  async handle(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const user = await this.createUserAction.execute(createUserDto);

    return new UserResponseDto(user);
  }
}
