import { Injectable } from '@nestjs/common';

@Injectable()
export class TestJob {
  testJob(): void {
    console.log('Test job started');
  }
}
