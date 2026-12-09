import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Medication } from '@common/domains/medications/domain/medication.entity';
import { JobsModule } from '@common/jobs/jobs.module';
import { CreateMedicationAction } from './actions/create-medication.action';

@Module({
  imports: [TypeOrmModule.forFeature([Medication]), JobsModule],
  providers: [CreateMedicationAction],
  exports: [CreateMedicationAction],
})
export class MedicationsModule {}
