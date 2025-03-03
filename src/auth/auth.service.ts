import { Injectable } from '@nestjs/common';
import { PublicUser, UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './strategies/jwt/jwt.strategy';
import * as bcrypt from 'bcrypt';


@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(
    username: string,
    pass: string,
  ): Promise<PublicUser | null> {
    const user = await this.usersService.findOneByUsername(username);
    if (user && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user; // eslint-disable-line @typescript-eslint/no-unused-vars
      return result;
    }
    return null;
  }

  login(user: PublicUser) {
    const payload = {
      username: user.username,
      sub: user.id,
    } satisfies JwtPayload;
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
