import { Test, TestingModule } from '@nestjs/testing';
import { CreateUserAction } from '@common/domains/users/actions/create-user.action';
import { User } from '@common/domains/users/domain/user.entity';
import { JobDispatcher } from '@/apps/queue-worker/queue/dispatcher/job-dispatcher.service';
import { JobsModule } from '@/common/jobs/jobs.module';

jest.mock('@common/domains/users/domain/user.entity');

describe('CreateUserAction', () => {
  let action: CreateUserAction;
  let mockUser: jest.Mocked<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CreateUserAction, JobDispatcher],
      imports: [JobsModule],
    }).compile();

    action = module.get<CreateUserAction>(CreateUserAction);

    mockUser = new User() as jest.Mocked<User>;
    mockUser.id = 1;
    mockUser.name = 'testuser';
    mockUser.email = 'testuser@example.com';
    mockUser.password = 'testpassword123';

    jest.spyOn(JobDispatcher.prototype, 'dispatch').mockImplementation(() => {
      return null;
    });

    jest.spyOn(User, 'create').mockReturnValue(mockUser);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(action).toBeDefined();
  });

  it('should create a user', async () => {
    const createUserDto = {
      name: 'testuser',
      email: 'testuser@example.com',
      password: 'testpassword123',
    };

    jest.spyOn(mockUser, 'save').mockResolvedValue(mockUser);

    const result = await action.execute(createUserDto);

    expect(jest.spyOn(User, 'create')).toHaveBeenCalledWith(createUserDto);
    expect(jest.spyOn(mockUser, 'save')).toHaveBeenCalled();

    expect(result).toMatchObject({
      id: 1,
      name: 'testuser',
      email: 'testuser@example.com',
      password: 'testpassword123',
    });
  });
});
