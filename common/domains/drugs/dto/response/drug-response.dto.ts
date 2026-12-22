import { Expose, plainToInstance } from 'class-transformer';
import { RxNormDrug } from '@common/types/rxnorm/rxnorm.types';

export class DrugResponseDto {
  constructor(drug: RxNormDrug) {
    return plainToInstance(DrugResponseDto, drug);
  }

  @Expose()
  rxcui: string;

  @Expose()
  name: string;
}
