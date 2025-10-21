import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class TestCronTask {
  private readonly logger = new Logger(TestCronTask.name);

  @Cron(CronExpression.EVERY_MINUTE)
  handleCron() {
    this.logger.log('Cron job running every minute...');
    this.logger.log(`Current time: ${new Date().toISOString()}`);
  }
}
