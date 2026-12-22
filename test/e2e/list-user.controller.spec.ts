import { Test, TestingModule } from '@nestjs/testing';
import { ListUserController } from '@api/modules/users/controllers/list-user.controller';
import { ListUserAction } from '@/common/domains/users/actions/list-user.action';
import { User } from '@common/domains/users/domain/user.entity';
import { UserResponseDto } from '@common/domains/users/dto/response/user-response.dto';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

describe('ListUserController', () => {
  let controller: ListUserController;
  let listUserAction: jest.Mocked<ListUserAction>;
  let req: AuthenticatedRequest;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ListUserController],
      providers: [
        {
          provide: ListUserAction,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ListUserController>(ListUserController);
    listUserAction = module.get(ListUserAction);

    req = {
      user: Object.assign(new User(), {
        id: 1,
        name: 'John Doe',
        email: 'john.doe@example.com',
      }),
    } as AuthenticatedRequest;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return an array of UserResponseDto', async () => {
    const now = new Date();
    const mockUsers = [
      Object.assign(new User(), {
        id: 1,
        name: 'user1',
        email: 'user1@example.com',
        password: 'password1',
        createdAt: now,
        updatedAt: now,
      }),
      Object.assign(new User(), {
        id: 2,
        name: 'user2',
        email: 'user2@example.com',
        password: 'password2',
        createdAt: now,
        updatedAt: now,
      }),
    ];

    const executeSpy = jest
      .spyOn(listUserAction, 'execute')
      .mockResolvedValue(mockUsers);

    const result = await controller.handle(req);

    expect(executeSpy).toHaveBeenCalled();
    expect(result).toHaveLength(2);
    result.forEach((item) => {
      expect(item).toBeInstanceOf(UserResponseDto);
    });
  });

  it('should return an empty array when no users exist', async () => {
    const executeSpy = jest
      .spyOn(listUserAction, 'execute')
      .mockResolvedValue([]);

    const result = await controller.handle(req);

    expect(executeSpy).toHaveBeenCalled();
    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });

  it('should list users for the authenticated user', async () => {
    const executeSpy = jest
      .spyOn(listUserAction, 'execute')
      .mockResolvedValue([req.user]);

    await controller.handle(req);

    expect(executeSpy).toHaveBeenCalledWith(req.user);
  });
});
