import { NestFactory } from '@nestjs/core';
import { CronSchedulerModule } from './cron-scheduler.module';

async function bootstrap() {
  await NestFactory.createApplicationContext(CronSchedulerModule);

  console.log('Cron Scheduler started');
}
void bootstrap();
