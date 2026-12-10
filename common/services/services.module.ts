import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { rxnormConfig } from '@config/rxnorm.config';
import { RxNormService } from './rxnorm/rxnorm.service';

@Module({
  imports: [HttpModule, ConfigModule.forFeature(rxnormConfig)],
  providers: [RxNormService],
  exports: [RxNormService],
})
export class ServicesModule {}
