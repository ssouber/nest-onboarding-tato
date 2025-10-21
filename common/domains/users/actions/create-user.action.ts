import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { CreateUserDto } from '@common/domains/users/dto/create-user.dto';

@Injectable()
export class CreateUserAction {
  async execute(createUserDto: CreateUserDto): Promise<User> {
    const user = await User.create({ ...createUserDto }).save();

    return user;
  }
}
