import { Expose, plainToInstance } from 'class-transformer';
import { Medication } from '@common/domains/medications/domain/medication.entity';

export class MedicationResponseDto {
  constructor(medication: Medication) {
    return plainToInstance(MedicationResponseDto, medication);
  }

  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  rxcui: string | null;

  @Expose()
  dosage: string;

  @Expose()
  frequency_hours: number;

  @Expose()
  starts_on: string;

  @Expose()
  ends_on: string | null;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
