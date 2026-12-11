import { Test, TestingModule } from '@nestjs/testing';
import { ListUserAction } from '@/common/domains/users/actions/list-user.action';
import { User } from '@common/domains/users/domain/user.entity';
import { Role } from '@common/domains/users/domain/role.enum';

jest.mock('@common/domains/users/domain/user.entity');

describe('ListUserAction', () => {
  let action: ListUserAction;
  let authenticatedUser: User;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ListUserAction],
    }).compile();

    action = module.get<ListUserAction>(ListUserAction);

    authenticatedUser = Object.assign(new User(), {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: Role.Patient,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(action).toBeDefined();
  });

  it('should return an array of users', async () => {
    const mockUsers = [
      Object.assign(new User(), {
        id: 1,
        name: 'user1',
        email: 'user1@example.com',
        password: 'password1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      Object.assign(new User(), {
        id: 2,
        name: 'user2',
        email: 'user2@example.com',
        password: 'password2',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];

    const findSpy = jest.spyOn(User, 'find').mockResolvedValue(mockUsers);

    const result = await action.execute(authenticatedUser);

    expect(findSpy).toHaveBeenCalled();
    expect(result).toEqual(mockUsers);
    expect(result).toHaveLength(2);
  });

  it('should return an empty array when no users exist', async () => {
    const findSpy = jest.spyOn(User, 'find').mockResolvedValue([]);

    const result = await action.execute(authenticatedUser);

    expect(findSpy).toHaveBeenCalled();
    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });

  it('should only query the authenticated user', async () => {
    const findSpy = jest
      .spyOn(User, 'find')
      .mockResolvedValue([authenticatedUser]);

    await action.execute(authenticatedUser);

    expect(findSpy).toHaveBeenCalledWith({
      where: { id: authenticatedUser.id },
    });
  });

  it('should query every user when the authenticated user is an admin', async () => {
    const admin = Object.assign(new User(), { id: 2, role: Role.Admin });
    const findSpy = jest.spyOn(User, 'find').mockResolvedValue([admin]);

    await action.execute(admin);

    expect(findSpy).toHaveBeenCalledWith();
  });
});
