import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CommandsModule } from '@/common/commands/commands.module';
import { TestCronTask } from './tasks/test-cron.task';

@Module({
  imports: [ScheduleModule.forRoot(), CommandsModule],
  exports: [TestCronTask],
  providers: [TestCronTask],
})
export class CronSchedulerModule {}
