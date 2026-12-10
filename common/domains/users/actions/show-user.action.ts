import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { ModelNotFoundException } from '@common/exceptions/http/model-not-found.exception';

@Injectable()
export class ShowUserAction {
  execute(authenticatedUser: User, user: User): User {
    if (user.id !== authenticatedUser.id) {
      throw new ModelNotFoundException('User not found');
    }

    return user;
  }
}
