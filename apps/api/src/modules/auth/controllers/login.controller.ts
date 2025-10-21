import { Controller, Post, Request, UseGuards } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { LoginAction } from '@common/domains/auth/actions/login.action';
import { User } from '@common/domains/users/domain/user.entity';
import { LocalAuthGuard } from '@api/auth/strategies/local/local-auth.guard';

type AuthenticatedRequest = ExpressRequest & { user: User };

@Controller('auth')
export class LoginController {
  constructor(private readonly loginAction: LoginAction) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Request() req: AuthenticatedRequest) {
    return this.loginAction.execute({
      username: req.user.username,
      sub: req.user.id,
    });
  }
}
