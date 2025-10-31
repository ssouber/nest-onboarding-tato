import { ConflictException, Injectable } from '@nestjs/common';
import { User } from '@common/domains/users/domain/user.entity';
import { CreateUserDto } from '@common/domains/users/dto/request/create-user.dto';
import { JobDispatcher } from '@/apps/queue-worker/queue/dispatcher/job-dispatcher.service';
import { TestJob } from '@common/jobs/test.job';

@Injectable()
export class CreateUserAction {
  constructor(
    private readonly dispatcher: JobDispatcher,
    private readonly testJob: TestJob,
  ) {}

  async execute(createUserDto: CreateUserDto): Promise<User> {
    const emailExists = await User.existsBy({
      email: createUserDto.email,
    });

    if (emailExists) {
      throw new ConflictException('Email already exists');
    }

    const user = await User.create({ ...createUserDto }).save();

    this.dispatcher.dispatch(this.testJob, {
      test: `User created: ${user.email}`,
    });

    return user;
  }
}
