import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { CreateMedicationAction } from './actions/create-medication.action';

@Module({
  imports: [TypeOrmModule.forFeature([Medication])],
  providers: [CreateMedicationAction],
  exports: [CreateMedicationAction],
})
export class MedicationsModule {}
