import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ListMedicationDto } from '@common/domains/medications/dto/request/list-medication.dto';

export class ListMedicationRequest {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  perPage: number = 10;

  toDto(): ListMedicationDto {
    return new ListMedicationDto({
      page: this.page,
      perPage: this.perPage,
    });
  }
}
