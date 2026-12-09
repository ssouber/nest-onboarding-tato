import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfigType } from '@/config/app.config';
import { GetUserAction } from '@common/domains/users/actions/get-user.action';
import { User } from '@common/domains/users/domain/user.entity';
import { UnauthenticatedException } from '@common/exceptions/http/unauthenticated.exception';

export type JwtPayload = {
  sub: number;
  name: string;
  email: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly getUserAction: GetUserAction,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<AppConfigType>('app')!.jwt.secret,
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const user = await this.getUserAction.execute(payload.sub);

    if (!user) {
      throw new UnauthenticatedException();
    }

    return user;
  }
}
