import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from '@config/datasource.config';
import { appConfig } from '@config/app.config';
import { TestCommand } from './test.command';
import { SeedMedicationsCommand } from './seed-medications.command';

@Module({
  imports: [TypeOrmModule.forRoot(config), ConfigModule.forFeature(appConfig)],
  providers: [TestCommand, SeedMedicationsCommand],
  exports: [TestCommand, SeedMedicationsCommand],
})
export class CommandsModule {}
