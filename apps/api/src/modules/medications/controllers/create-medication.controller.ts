import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { CreateMedicationRequest } from '@api/modules/medications/requests/create-medication.request';
import { CreateMedicationAction } from '@common/domains/medications/actions/create-medication.action';
import { MedicationResponseDto } from '@common/domains/medications/dto/response/medication-response.dto';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { RolesGuard } from '@api/guards/roles.guard';
import { Roles } from '@api/decorators/roles.decorator';
import { Role } from '@common/domains/users/domain/role.enum';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

@Controller('medications')
export class CreateMedicationController {
  constructor(
    private readonly createMedicationAction: CreateMedicationAction,
  ) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Patient)
  @Post()
  async handle(
    @Request() req: AuthenticatedRequest,
    @Body() request: CreateMedicationRequest,
  ): Promise<MedicationResponseDto> {
    const medication = await this.createMedicationAction.execute(
      req.user,
      request.toDto(),
    );

    return new MedicationResponseDto(medication);
  }
}
