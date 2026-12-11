import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { JobsModule } from '@common/jobs/jobs.module';
import { CreateMedicationAction } from './actions/create-medication.action';
import { ShowMedicationAction } from './actions/show-medication.action';
import { DeleteMedicationAction } from './actions/delete-medication.action';
import { ListMedicationAction } from './actions/list-medication.action';

@Module({
  imports: [TypeOrmModule.forFeature([Medication]), JobsModule],
  providers: [
    CreateMedicationAction,
    ShowMedicationAction,
    DeleteMedicationAction,
    ListMedicationAction,
  ],
  exports: [
    CreateMedicationAction,
    ShowMedicationAction,
    DeleteMedicationAction,
    ListMedicationAction,
  ],
})
export class MedicationsModule {}
