import { Module } from '@nestjs/common';
import { MedicationsModule as MedicationsDomainModule } from '@common/domains/medications/medications.module';
import { CreateMedicationController } from './controllers/create-medication.controller';

@Module({
  imports: [MedicationsDomainModule],
  controllers: [CreateMedicationController],
})
export class MedicationsModule {}
