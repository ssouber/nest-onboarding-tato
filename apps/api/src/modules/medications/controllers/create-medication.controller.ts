import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { CreateMedicationRequest } from '@api/modules/medications/requests/create-medication.request';
import { MedicationResponseDto } from '@common/domains/medications/dto/response/medication-response.dto';
import { CreateMedicationAction } from '@common/domains/medications/actions/create-medication.action';
import { JwtAuthGuard } from '@api/auth/strategies/jwt/jwt-auth.guard';
import { PublicUser } from '@api/auth/strategies/jwt/jwt.strategy';

type AuthenticatedRequest = ExpressRequest & { user: PublicUser };

@Controller('medications')
export class CreateMedicationController {
  constructor(
    private readonly createMedicationAction: CreateMedicationAction,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async handle(
    @Request() req: AuthenticatedRequest,
    @Body() request: CreateMedicationRequest,
  ): Promise<MedicationResponseDto> {
    const medication = await this.createMedicationAction.execute(
      req.user.id,
      request.toDto(),
    );

    return new MedicationResponseDto(medication);
  }
}
