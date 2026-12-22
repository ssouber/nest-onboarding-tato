import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { SearchDrugsRequest } from '@api/modules/drugs/requests/search-drugs.request';
import { SearchDrugsAction } from '@common/domains/drugs/actions/search-drugs.action';
import { DrugResponseDto } from '@common/domains/drugs/dto/response/drug-response.dto';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { RolesGuard } from '@api/guards/roles.guard';
import { Roles } from '@api/decorators/roles.decorator';
import { Role } from '@common/domains/users/domain/role.enum';

@Controller('drugs')
export class SearchDrugsController {
  constructor(private readonly searchDrugsAction: SearchDrugsAction) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Patient)
  @Get('search')
  async handle(
    @Query() request: SearchDrugsRequest,
  ): Promise<DrugResponseDto[]> {
    const drugs = await this.searchDrugsAction.execute(request.toDto());

    return drugs.map((drug) => new DrugResponseDto(drug));
  }
}
