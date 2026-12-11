import { HttpStatus } from '@nestjs/common';
import { HttpException } from './http.exception';

export class ForbiddenException extends HttpException {
  constructor(message?: string, data?: Record<string, any>) {
    super(HttpStatus.FORBIDDEN, 'forbidden', message, data);
  }
}
