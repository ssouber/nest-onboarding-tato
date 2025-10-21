import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TestCronTask } from './tasks/test-cron.task';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [TestCronTask],
})
export class CronSchedulerModule {}
