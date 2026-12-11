import { Module } from '@nestjs/common';
import { MedicationsModule as MedicationsDomainModule } from '@common/domains/medications/medications.module';
import { CreateMedicationController } from './controllers/create-medication.controller';
import { GetMedicationController } from './controllers/get-medication.controller';
import { DeleteMedicationController } from './controllers/delete-medication.controller';
import { ListMedicationController } from './controllers/list-medication.controller';

@Module({
  imports: [MedicationsDomainModule],
  controllers: [
    CreateMedicationController,
    GetMedicationController,
    DeleteMedicationController,
    ListMedicationController,
  ],
})
export class MedicationsModule {}
