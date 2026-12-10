import { Injectable } from '@nestjs/common';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { CreateMedicationDto } from '@common/domains/medications/dto/request/create-medication.dto';
import { User } from '@common/domains/users/domain/user.entity';
import { InvalidActionException } from '@common/exceptions/http/invalid-action.exception';
import { JobDispatcher } from '@/apps/queue-worker/queue/dispatcher/job-dispatcher.service';
import { MedicationReminderJob } from '@common/jobs/medication-reminder.job';

@Injectable()
export class CreateMedicationAction {
  constructor(
    private readonly jobDispatcher: JobDispatcher,
    private readonly medicationReminderJob: MedicationReminderJob,
  ) {}

  async execute(
    user: User,
    createMedicationDto: CreateMedicationDto,
  ): Promise<Medication> {
    if (
      this.isActive(createMedicationDto.ends_on) &&
      (await this.hasActiveMedicationNamed(user.id, createMedicationDto.name))
    ) {
      throw new InvalidActionException(
        'You already have an active medication with this name',
      );
    }

    const medication = new Medication();
    medication.user_id = user.id;
    medication.name = createMedicationDto.name;
    medication.rxcui = createMedicationDto.rxcui;
    medication.dosage = createMedicationDto.dosage;
    medication.frequency_hours = createMedicationDto.frequency_hours;
    medication.starts_on = createMedicationDto.starts_on;
    medication.ends_on = createMedicationDto.ends_on;

    await medication.save();

    this.jobDispatcher.dispatch(this.medicationReminderJob, {
      medicationId: medication.id,
      userId: user.id,
    });

    return medication;
  }

  private isActive(endsOn: string | null): boolean {
    const today = new Date().toISOString().slice(0, 10);

    return endsOn === null || endsOn >= today;
  }

  private hasActiveMedicationNamed(
    userId: number,
    name: string,
  ): Promise<boolean> {
    return Medication.createQueryBuilder('medication')
      .where('medication.user_id = :userId', { userId })
      .andWhere('LOWER(medication.name) = LOWER(:name)', { name })
      .andWhere(
        '(medication.ends_on IS NULL OR medication.ends_on >= CURRENT_DATE)',
      )
      .getExists();
  }
}
