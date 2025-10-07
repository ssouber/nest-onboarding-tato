import { Injectable } from '@nestjs/common';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

export type PublicUser = Pick<User, 'id' | 'username'>;

@Injectable()
export class UsersService {
  findAll(): Promise<User[]> {
    return User.find();
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    return User.create({ ...createUserDto }).save();
  }

  async update(user: User, updateUserDto: UpdateUserDto): Promise<User> {
    Object.assign(user, updateUserDto);

    return user.save();
  }

  async findOneById(id: number): Promise<User | null> {
    const user = await User.findOneByOrFail({ id });

    return user;
  }

  async findOneByUsername(username: string): Promise<User | null> {
    const user = await User.findOneByOrFail({ username });

    return user;
  }

  async remove(user: User): Promise<void> {
    await user.remove();
  }
}
