import { Module } from '@nestjs/common';
import { QueueModule } from '@/apps/queue-worker/queue/queue.module';
import { TestJob } from './test.job';

@Module({
  imports: [QueueModule],
  providers: [TestJob],
  exports: [TestJob],
})
export class JobsModule {}
