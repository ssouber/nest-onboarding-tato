import { IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { trim } from '@api/transformers/string.transformers';
import { SearchDrugsDto } from '@common/domains/drugs/dto/request/search-drugs.dto';

export class SearchDrugsRequest {
  @Transform(trim)
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  toDto(): SearchDrugsDto {
    return new SearchDrugsDto({
      name: this.name,
    });
  }
}
