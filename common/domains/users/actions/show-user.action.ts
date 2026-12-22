import { Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { Role } from '@common/domains/users/domain/role.enum';
import { ModelNotFoundException } from '@common/exceptions/http/model-not-found.exception';

@Injectable()
export class ShowUserAction {
  execute(authenticatedUser: User, user: User): User {
    const isOwner = user.id === authenticatedUser.id;
    const isAdmin = authenticatedUser.role === Role.Admin;

    if (!isOwner && !isAdmin) {
      throw new ModelNotFoundException('User not found');
    }

    return user;
  }
}
