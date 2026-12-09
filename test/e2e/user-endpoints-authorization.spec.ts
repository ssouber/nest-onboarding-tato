import { Test, TestingModule } from '@nestjs/testing';
import {
  ClassSerializerInterceptor,
  HttpStatus,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { FindOneOptions, FindOptionsWhere, Repository } from 'typeorm';
import { GetProfileController } from '@api/modules/auth/controllers/profile.controller';
import { ListUserController } from '@api/modules/users/controllers/list-user.controller';
import { GetUserByIdController } from '@api/modules/users/controllers/get-user-by-id.controller';
import { UpdateUserController } from '@api/modules/users/controllers/update-user.controller';
import { JwtStrategy } from '@api/auth/strategies/jwt/jwt.strategy';
import { TransformInterceptor } from '@api/interceptors/transform.interceptor';
import { GetUserAction } from '@common/domains/users/actions/get-user.action';
import { ListUserAction } from '@common/domains/users/actions/list-user.action';
import { ShowUserAction } from '@common/domains/users/actions/show-user.action';
import { UpdateUserAction } from '@common/domains/users/actions/update-user.action';
import { User } from '@common/domains/users/domain/user.entity';
import { appConfig } from '@config/app.config';

const JWT_SECRET = 'test-secret';

describe('User endpoints authorization', () => {
  let app: INestApplication<App>;
  let ownToken: string;

  const authenticatedUser = Object.assign(new User(), {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: 'hashed-password123',
  });
  const otherUser = Object.assign(new User(), {
    id: 2,
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    password: 'hashed-password123',
  });
  const users = [authenticatedUser, otherUser];

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PassportModule],
      controllers: [
        GetProfileController,
        ListUserController,
        GetUserByIdController,
        UpdateUserController,
      ],
      providers: [
        JwtStrategy,
        GetUserAction,
        ListUserAction,
        ShowUserAction,
        UpdateUserAction,
        {
          provide: ConfigService,
          useValue: { get: () => ({ jwt: { secret: JWT_SECRET } }) },
        },
        {
          provide: appConfig.KEY,
          useValue: { bcrypt: { saltRounds: 4 } },
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      }),
    );
    const reflector = app.get(Reflector);
    app.useGlobalInterceptors(
      new ClassSerializerInterceptor(reflector, {
        excludeExtraneousValues: true,
      }),
      new TransformInterceptor(reflector),
    );
    await app.init();

    ownToken = new JwtService({ secret: JWT_SECRET }).sign({
      name: authenticatedUser.name,
      email: authenticatedUser.email,
      sub: authenticatedUser.id,
    });
  });

  beforeEach(() => {
    jest.spyOn(User, 'getRepository').mockReturnValue({
      metadata: { primaryColumns: [{ propertyName: 'id', type: Number }] },
    } as unknown as Repository<User>);
    jest
      .spyOn(User, 'findOne')
      .mockImplementation((options: FindOneOptions<User>) => {
        const where = options.where as FindOptionsWhere<User>;

        return Promise.resolve(
          users.find((user) => user.id === where.id) ?? null,
        );
      });
    jest
      .spyOn(User, 'find')
      .mockImplementation((options?: FindOneOptions<User>) => {
        const where = options?.where as FindOptionsWhere<User>;

        return Promise.resolve(users.filter((user) => user.id === where.id));
      });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should reject GET /auth/me without a token', async () => {
    await request(app.getHttpServer())
      .get('/api/auth/me')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should reject GET /users without a token', async () => {
    await request(app.getHttpServer())
      .get('/api/users')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should reject GET /users/:id without a token', async () => {
    await request(app.getHttpServer())
      .get(`/api/users/${authenticatedUser.id}`)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should reject PATCH /users/:id without a token', async () => {
    await request(app.getHttpServer())
      .patch(`/api/users/${authenticatedUser.id}`)
      .send({ name: 'John Updated' })
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should return the authenticated user profile without the password', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${ownToken}`);

    expect(response.body).toEqual({
      data: {
        id: authenticatedUser.id,
        name: authenticatedUser.name,
        email: authenticatedUser.email,
      },
    });
  });

  it('should return the authenticated user on GET /users/:id', async () => {
    await request(app.getHttpServer())
      .get(`/api/users/${authenticatedUser.id}`)
      .set('Authorization', `Bearer ${ownToken}`)
      .expect(HttpStatus.OK);
  });

  it("should answer 404 on GET /users/:id for another user's id", async () => {
    await request(app.getHttpServer())
      .get(`/api/users/${otherUser.id}`)
      .set('Authorization', `Bearer ${ownToken}`)
      .expect(HttpStatus.NOT_FOUND);
  });

  it("should answer 404 on PATCH /users/:id for another user's id", async () => {
    await request(app.getHttpServer())
      .patch(`/api/users/${otherUser.id}`)
      .set('Authorization', `Bearer ${ownToken}`)
      .send({ name: 'Jane Updated' })
      .expect(HttpStatus.NOT_FOUND);
  });

  it("should answer another user's id exactly like a missing id", async () => {
    const server = app.getHttpServer();
    const missingResponse = await request(server)
      .get('/api/users/999')
      .set('Authorization', `Bearer ${ownToken}`);

    const otherUserResponse = await request(server)
      .get(`/api/users/${otherUser.id}`)
      .set('Authorization', `Bearer ${ownToken}`);

    expect(otherUserResponse.body).toEqual(missingResponse.body);
  });
});
