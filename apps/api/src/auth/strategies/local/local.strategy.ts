import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ValidateUserAction } from '@common/domains/auth/actions/validate-user.action';
import { User } from '@common/domains/users/domain/user.entity';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private validateUserAction: ValidateUserAction) {
    super({
      usernameField: 'username',
    });
  }

  async validate(username: string, password: string): Promise<User> {
    const user = await this.validateUserAction.execute(username, password);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
