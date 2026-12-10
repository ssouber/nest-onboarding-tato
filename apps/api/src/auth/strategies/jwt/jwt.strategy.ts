import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfigType } from '@/config/app.config';
import { GetUserAction } from '@common/domains/users/actions/get-user.action';
import { User } from '@common/domains/users/domain/user.entity';

export type JwtPayload = {
  sub: number;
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

  validate(payload: JwtPayload): Promise<User | null> {
    return this.getUserAction.execute(payload.sub);
  }
}
