import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from '@api/auth/strategies/jwt/jwt.strategy';
import { GetUserAction } from '@common/domains/users/actions/get-user.action';
import { User } from '@common/domains/users/domain/user.entity';
import { UnauthenticatedException } from '@common/exceptions/http/unauthenticated.exception';

jest.mock('@common/domains/users/domain/user.entity');

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let getUserAction: jest.Mocked<GetUserAction>;

  const payload = {
    sub: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: { get: () => ({ jwt: { secret: 'test-secret' } }) },
        },
        {
          provide: GetUserAction,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    getUserAction = module.get(GetUserAction);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return the full user loaded by the token subject', async () => {
    const user = Object.assign(new User(), {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@example.com',
    });
    getUserAction.execute.mockResolvedValue(user);

    const result = await strategy.validate(payload);

    expect(result).toBe(user);
  });

  it('should throw UnauthenticatedException when the user no longer exists', async () => {
    getUserAction.execute.mockResolvedValue(null);

    await expect(strategy.validate(payload)).rejects.toThrow(
      UnauthenticatedException,
    );
  });
});
