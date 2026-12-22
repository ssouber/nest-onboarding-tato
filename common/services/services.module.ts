import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule } from '@nestjs/config';
import { rxnormConfig } from '@config/rxnorm.config';
import { mailConfig } from '@config/mail.config';
import { RxNormService } from './rxnorm/rxnorm.service';
import { MailService } from './mail/mail.service';

@Module({
  imports: [
    HttpModule,
    CacheModule.register(),
    ConfigModule.forFeature(rxnormConfig),
    ConfigModule.forFeature(mailConfig),
  ],
  providers: [RxNormService, MailService],
  exports: [RxNormService, MailService],
})
export class ServicesModule {}
