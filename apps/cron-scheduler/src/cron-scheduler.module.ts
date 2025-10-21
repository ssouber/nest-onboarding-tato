import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from '@config/datasource.config';

@Module({
  imports: [TypeOrmModule.forRoot(config)],
  providers: [],
})
export class CronSchedulerModule {}
