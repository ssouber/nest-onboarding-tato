import { Module } from '@nestjs/common';
import { LocalStrategy } from './strategies/local/local.strategy';
import { UsersModule } from '@api/modules/users/users.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from './constants';
import { LoginController } from '@api/modules/auth/controllers/login.controller';
import { ProfileController } from '@api/modules/auth/controllers/profile.controller';
import { AuthActionsModule } from '@common/domains/auth/auth.module';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.register({
      global: true,
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '60s' },
    }),
    AuthActionsModule,
  ],
  providers: [LocalStrategy],
  exports: [],
  controllers: [LoginController, ProfileController],
})
export class AuthModule {}
