import { Injectable } from '@nestjs/common';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { CreateMedicationDto } from '@common/domains/medications/dto/request/create-medication.dto';
import { JobDispatcher } from '@/apps/queue-worker/queue/dispatcher/job-dispatcher.service';
import { MedicationReminderJob } from '@common/jobs/medication-reminder.job';

@Injectable()
export class CreateMedicationAction {
  constructor(
    private readonly dispatcher: JobDispatcher,
    private readonly medicationReminderJob: MedicationReminderJob,
  ) {}

  async execute(
    userId: number,
    createMedicationDto: CreateMedicationDto,
  ): Promise<Medication> {
    const medication = new Medication();
    medication.user_id = userId;
    medication.name = createMedicationDto.name;
    medication.rxcui = createMedicationDto.rxcui ?? null;
    medication.dosage = createMedicationDto.dosage;
    medication.frequency_hours = createMedicationDto.frequency_hours;
    medication.starts_on = createMedicationDto.starts_on;
    medication.ends_on = createMedicationDto.ends_on ?? null;

    await medication.save();

    this.dispatcher.dispatch(this.medicationReminderJob, {
      medicationId: medication.id,
      userId,
    });

    return medication;
  }
}
