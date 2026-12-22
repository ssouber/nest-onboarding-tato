import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@common/domains/users/domain/user.entity';
import { CreateUserAction } from './actions/create-user.action';
import { GetUserAction } from './actions/get-user.action';
import { UpdateUserAction } from './actions/update-user.action';
import { ListUserAction } from './actions/list-user.action';
import { ShowUserAction } from './actions/show-user.action';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [
    CreateUserAction,
    GetUserAction,
    UpdateUserAction,
    ListUserAction,
    ShowUserAction,
  ],
  exports: [
    CreateUserAction,
    GetUserAction,
    UpdateUserAction,
    ListUserAction,
    ShowUserAction,
  ],
})
export class UsersModule {}
