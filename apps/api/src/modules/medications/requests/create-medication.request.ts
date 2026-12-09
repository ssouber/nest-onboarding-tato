import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { CreateMedicationDto } from '@common/domains/medications/dto/request/create-medication.dto';

export class CreateMedicationRequest {
  @IsString()
  @Length(2, 100)
  name: string;

  @IsOptional()
  @IsString()
  rxcui?: string;

  @IsNotEmpty()
  @IsString()
  dosage: string;

  @IsInt()
  @Min(1)
  @Max(24)
  frequency_hours: number;

  @IsDateString()
  starts_on: string;

  @IsOptional()
  @IsDateString()
  ends_on?: string;

  toDto(): CreateMedicationDto {
    return new CreateMedicationDto({
      name: this.name,
      rxcui: this.rxcui,
      dosage: this.dosage,
      frequency_hours: this.frequency_hours,
      starts_on: this.starts_on,
      ends_on: this.ends_on,
    });
  }
}
