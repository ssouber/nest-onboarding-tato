import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class LoginAction {
  constructor(private readonly jwtService: JwtService) {}

  execute(payload: { username: string; sub: number }): {
    access_token: string;
  } {
    return { access_token: this.jwtService.sign(payload) };
  }
}
