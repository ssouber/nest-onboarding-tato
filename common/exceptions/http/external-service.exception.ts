import { HttpStatus } from '@nestjs/common';
import { HttpException } from './http.exception';

export class ExternalServiceException extends HttpException {
  constructor(
    message: string = 'The external service is not available. Please try again later.',
    data?: Record<string, any>,
  ) {
    super(HttpStatus.BAD_GATEWAY, 'external_service_error', message, data);
  }
}
