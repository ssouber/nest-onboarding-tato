import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { User } from '@common/domains/users/domain/user.entity';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';

type AuthenticatedRequest = ExpressRequest & { user: User };

@Controller('auth')
export class ProfileController {
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Request() req: AuthenticatedRequest) {
    return req.user;
  }
}
