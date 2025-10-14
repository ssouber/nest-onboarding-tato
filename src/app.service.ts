import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  healthCheck(): string {
    // TODO: perform check of the DB connection or other services if needed
    return 'OK';
  }
}
