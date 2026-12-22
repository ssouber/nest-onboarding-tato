import { Module } from '@nestjs/common';
import { QueueModule } from '@/apps/queue-worker/queue/queue.module';
import { DispatcherModule } from '@/apps/queue-worker/queue/dispatcher/dispatcher.module';
import { NotificationsModule } from '@common/domains/notifications/notifications.module';
import { TestJob } from './test.job';
import { MedicationReminderJob } from './medication-reminder.job';

@Module({
  imports: [QueueModule, DispatcherModule, NotificationsModule],
  providers: [TestJob, MedicationReminderJob],
  exports: [TestJob, MedicationReminderJob, DispatcherModule],
})
export class JobsModule {}
