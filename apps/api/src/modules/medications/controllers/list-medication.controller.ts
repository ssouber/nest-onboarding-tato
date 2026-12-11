import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { ListMedicationRequest } from '@api/modules/medications/requests/list-medication.request';
import { ListMedicationAction } from '@common/domains/medications/actions/list-medication.action';
import { MedicationResponseDto } from '@common/domains/medications/dto/response/medication-response.dto';
import { PaginatedResult } from '@common/types/pagination.types';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { RolesGuard } from '@api/guards/roles.guard';
import { Roles } from '@api/decorators/roles.decorator';
import { Role } from '@common/domains/users/domain/role.enum';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

@Controller('me/medications')
export class ListMedicationController {
  constructor(private readonly listMedicationAction: ListMedicationAction) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Patient)
  @Get()
  async handle(
    @Request() req: AuthenticatedRequest,
    @Query() request: ListMedicationRequest,
  ): Promise<PaginatedResult<MedicationResponseDto>> {
    const { data, meta } = await this.listMedicationAction.execute(
      req.user,
      request.toDto(),
    );

    return {
      data: data.map((medication) => new MedicationResponseDto(medication)),
      meta,
    };
  }
}
