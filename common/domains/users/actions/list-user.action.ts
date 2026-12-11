import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { Role } from '@common/domains/users/domain/role.enum';

@Injectable()
export class ListUserAction {
  async execute(authenticatedUser: User): Promise<User[]> {
    if (authenticatedUser.role === Role.Admin) {
      return User.find();
    }

    return User.find({ where: { id: authenticatedUser.id } });
  }
}
