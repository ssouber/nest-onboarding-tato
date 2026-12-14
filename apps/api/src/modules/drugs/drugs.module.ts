import { Module } from '@nestjs/common';
import { DrugsModule as DrugsDomainModule } from '@common/domains/drugs/drugs.module';
import { SearchDrugsController } from './controllers/search-drugs.controller';

@Module({
  imports: [DrugsDomainModule],
  controllers: [SearchDrugsController],
})
export class DrugsModule {}
