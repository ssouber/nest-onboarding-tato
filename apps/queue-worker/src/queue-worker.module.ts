import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from '@config/datasource.config';
import { TestJob } from './jobs/test-job.job';

@Module({
  imports: [TypeOrmModule.forRoot(config)],
  providers: [TestJob],
})
export class QueueWorkerModule {}
