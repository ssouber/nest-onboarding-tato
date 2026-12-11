import { Test, TestingModule } from '@nestjs/testing';
import { ShowUserAction } from '@common/domains/users/actions/show-user.action';
import { User } from '@common/domains/users/domain/user.entity';
import { Role } from '@common/domains/users/domain/role.enum';
import { ModelNotFoundException } from '@common/exceptions/http/model-not-found.exception';

jest.mock('@common/domains/users/domain/user.entity');

describe('ShowUserAction', () => {
  let action: ShowUserAction;
  let authenticatedUser: User;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ShowUserAction],
    }).compile();

    action = module.get<ShowUserAction>(ShowUserAction);

    authenticatedUser = Object.assign(new User(), {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: Role.Patient,
    });
  });

  it('should return the user when it is the authenticated user', () => {
    const result = action.execute(authenticatedUser, authenticatedUser);

    expect(result).toBe(authenticatedUser);
  });

  it('should throw ModelNotFoundException when the user is another user', () => {
    const otherUser = Object.assign(new User(), {
      id: 2,
      name: 'Jane Doe',
      email: 'jane.doe@example.com',
    });

    expect(() => action.execute(authenticatedUser, otherUser)).toThrow(
      ModelNotFoundException,
    );
  });

  it('should return another user when the authenticated user is an admin', () => {
    const admin = Object.assign(new User(), { id: 3, role: Role.Admin });

    const result = action.execute(admin, authenticatedUser);

    expect(result).toBe(authenticatedUser);
  });
});
