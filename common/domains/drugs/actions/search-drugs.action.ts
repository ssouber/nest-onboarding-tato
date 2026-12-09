import { Injectable } from '@nestjs/common';
import { RxNormService } from '@common/services/rxnorm/rxnorm.service';
import { SearchDrugsDto } from '@common/domains/drugs/dto/request/search-drugs.dto';
import { RxNormDrug } from '@common/types/rxnorm/rxnorm.types';

@Injectable()
export class SearchDrugsAction {
  constructor(private readonly rxNormService: RxNormService) {}

  async execute(searchDrugsDto: SearchDrugsDto): Promise<RxNormDrug[]> {
    return this.rxNormService.searchDrugs(searchDrugsDto.name);
  }
}
