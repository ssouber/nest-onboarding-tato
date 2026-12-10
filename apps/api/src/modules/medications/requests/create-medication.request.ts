import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { Transform, TransformFnParams } from 'class-transformer';
import { IsAfterOrEqual } from '@api/validators/is-after-or-equal.validator';
import { CreateMedicationDto } from '@common/domains/medications/dto/request/create-medication.dto';

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

const trim = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

const emptyToNull = ({ value }: TransformFnParams): unknown =>
  value === '' ? null : value;

export class CreateMedicationRequest {
  @Transform(trim)
  @IsString()
  @Length(2, 100)
  name: string;

  @Transform(emptyToNull)
  @IsOptional()
  @IsString()
  rxcui?: string | null;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  dosage: string;

  @IsInt()
  @Min(1)
  @Max(24)
  frequency_hours: number;

  @Matches(DATE_FORMAT, { message: 'starts_on must use the YYYY-MM-DD format' })
  @IsDateString({ strict: true })
  starts_on: string;

  @IsOptional()
  @Matches(DATE_FORMAT, { message: 'ends_on must use the YYYY-MM-DD format' })
  @IsDateString({ strict: true })
  @IsAfterOrEqual('starts_on')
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
