import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { DeleteMedicationAction } from '@common/domains/medications/actions/delete-medication.action';
import { BindModel } from '@api/decorators/bind-model.decorator';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { RolesGuard } from '@api/guards/roles.guard';
import { Roles } from '@api/decorators/roles.decorator';
import { Role } from '@common/domains/users/domain/role.enum';
import { AuthenticatedRequest } from '@api/auth/types/authenticated-request.types';

@Controller('medications')
export class DeleteMedicationController {
  constructor(
    private readonly deleteMedicationAction: DeleteMedicationAction,
  ) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Patient)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Request() req: AuthenticatedRequest,
    @BindModel(Medication) medication: Medication,
  ): Promise<void> {
    await this.deleteMedicationAction.execute(req.user, medication);
  }
}
