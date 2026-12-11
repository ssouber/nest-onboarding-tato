import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { MedicationResponseDto } from '@common/domains/medications/dto/response/medication-response.dto';
import { ShowMedicationAction } from '@common/domains/medications/actions/show-medication.action';
import { BindModel } from '@api/decorators/bind-model.decorator';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { RolesGuard } from '@api/guards/roles.guard';
import { Roles } from '@api/decorators/roles.decorator';
import { Role } from '@common/domains/users/domain/role.enum';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

@Controller('medications')
export class GetMedicationController {
  constructor(private readonly showMedicationAction: ShowMedicationAction) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Patient)
  @Get(':id')
  handle(
    @Request() req: AuthenticatedRequest,
    @BindModel(Medication) medication: Medication,
  ): MedicationResponseDto {
    return new MedicationResponseDto(
      this.showMedicationAction.execute(req.user, medication),
    );
  }
}
