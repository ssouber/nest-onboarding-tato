import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from '@common/domains/users/domain/user.entity';
import { UpdateUserDto } from '@common/domains/users/dto/request/update-user.dto';
import { appConfig, AppConfigType } from '@config/app.config';
import { ModelNotFoundException } from '@common/exceptions/http/model-not-found.exception';

@Injectable()
export class UpdateUserAction {
  constructor(
    @Inject(appConfig.KEY)
    private readonly config: AppConfigType,
  ) {}

  async execute(
    authenticatedUser: User,
    user: User,
    updateUserDto: UpdateUserDto,
  ): Promise<User> {
    if (user.id !== authenticatedUser.id) {
      throw new ModelNotFoundException('User not found');
    }

    user.name = updateUserDto.name ?? user.name;
    user.email = updateUserDto.email ?? user.email;
    user.password = updateUserDto.password
      ? await bcrypt.hash(updateUserDto.password, this.config.bcrypt.saltRounds)
      : user.password;

    await user.save();

    return user;
  }
}
