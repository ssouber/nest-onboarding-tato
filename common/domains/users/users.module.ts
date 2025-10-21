import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@common/domains/users/domain/user.entity';
import { CreateUserAction } from './actions/create-user.action';
import { GetUserAction } from './actions/get-user.action';
import { UpdateUserAction } from './actions/update-user.action';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [CreateUserAction, GetUserAction, UpdateUserAction],
  exports: [CreateUserAction, GetUserAction, UpdateUserAction],
})
export class UsersModule {}
