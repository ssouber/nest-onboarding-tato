import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';

@Injectable()
export class GetUsersAction {
  async execute(): Promise<User[]> {
    const users = await User.find();

    return users;
  }
}
