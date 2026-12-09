import { IsNotEmpty, MinLength } from 'class-validator';
import { SearchDrugsDto } from '@common/domains/drugs/dto/request/search-drugs.dto';

export class SearchDrugsRequest {
  @IsNotEmpty()
  @MinLength(3)
  name: string;

  toDto(): SearchDrugsDto {
    return new SearchDrugsDto({
      name: this.name,
    });
  }
}
