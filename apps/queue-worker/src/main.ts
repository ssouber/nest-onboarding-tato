import { NestFactory } from '@nestjs/core';
import { QueueWorkerModule } from './queue-worker.module';

async function bootstrap() {
  await NestFactory.createApplicationContext(QueueWorkerModule);

  console.log('Queue Worker started');
}

void bootstrap();
