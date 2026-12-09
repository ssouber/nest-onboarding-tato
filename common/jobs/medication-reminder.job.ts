import { Injectable, Inject, Logger } from '@nestjs/common';
import { QUEUE_DRIVER } from '@/apps/queue-worker/queue/queue.module';
import { BaseJob } from '@/apps/queue-worker/queue/base/base-job';
import { IQueueDriver } from '@/apps/queue-worker/queue/interfaces/queue-driver.interface';
import { SendMedicationReminderEmailAction } from '@common/domains/notifications/actions/send-medication-reminder-email.action';

export interface MedicationReminderJobPayload {
  medicationId: number;
  userId: number;
}

@Injectable()
export class MedicationReminderJob extends BaseJob<MedicationReminderJobPayload> {
  private readonly logger = new Logger(MedicationReminderJob.name);

  readonly jobName = 'medication-reminder';
  readonly queueName = 'medication-reminders';

  constructor(
    @Inject(QUEUE_DRIVER) queueDriver: IQueueDriver,
    private readonly sendMedicationReminderEmailAction: SendMedicationReminderEmailAction,
  ) {
    super(queueDriver);
  }

  async handle(data: MedicationReminderJobPayload): Promise<void> {
    this.logger.log(
      `Sending medication reminder for medication ${data.medicationId} to user ${data.userId}`,
    );

    await this.sendMedicationReminderEmailAction.execute(data.userId);

    this.logger.log(
      `Medication reminder sent for medication ${data.medicationId}`,
    );
  }
}
