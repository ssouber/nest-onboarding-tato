import { Module } from '@nestjs/common';
import { ServicesModule } from '@common/services/services.module';
import { SendMedicationReminderEmailAction } from './actions/send-medication-reminder-email.action';

@Module({
  imports: [ServicesModule],
  providers: [SendMedicationReminderEmailAction],
  exports: [SendMedicationReminderEmailAction],
})
export class NotificationsModule {}
