import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { SearchDrugsRequest } from '@api/modules/drugs/requests/search-drugs.request';
import { SearchDrugsAction } from '@common/domains/drugs/actions/search-drugs.action';
import { DrugResponseDto } from '@common/domains/drugs/dto/response/drug-response.dto';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';

@Controller('drugs')
export class SearchDrugsController {
  constructor(private readonly searchDrugsAction: SearchDrugsAction) {}

  @UseGuards(JwtAuthGuard)
  @Get('search')
  async handle(
    @Query() request: SearchDrugsRequest,
  ): Promise<DrugResponseDto[]> {
    const drugs = await this.searchDrugsAction.execute(request.toDto());

    return drugs.map((drug) => new DrugResponseDto(drug));
  }
}
