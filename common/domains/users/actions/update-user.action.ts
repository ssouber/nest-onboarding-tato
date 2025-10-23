import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { UpdateUserDto } from '@common/domains/users/dto/request/update-user.dto';

@Injectable()
export class UpdateUserAction {
  async execute(user: User, updateUserDto: UpdateUserDto): Promise<User> {
    Object.assign(user, updateUserDto);
    const updatedUser = await user.save();

    return updatedUser;
  }
}
