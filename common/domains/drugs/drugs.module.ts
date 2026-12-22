import { Module } from '@nestjs/common';
import { ServicesModule } from '@common/services/services.module';
import { SearchDrugsAction } from './actions/search-drugs.action';

@Module({
  imports: [ServicesModule],
  providers: [SearchDrugsAction],
  exports: [SearchDrugsAction],
})
export class DrugsModule {}
