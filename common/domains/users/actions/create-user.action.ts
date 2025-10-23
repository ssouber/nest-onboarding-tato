import { ConflictException, Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { CreateUserDto } from '@common/domains/users/dto/request/create-user.dto';

@Injectable()
export class CreateUserAction {
  async execute(createUserDto: CreateUserDto): Promise<User> {
    const emailExists = await User.existsBy({
      email: createUserDto.email,
    });

    if (emailExists) {
      throw new ConflictException('Email already exists');
    }

    const user = await User.create({ ...createUserDto }).save();

    return user;
  }
}
