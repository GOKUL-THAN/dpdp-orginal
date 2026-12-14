import { Module } from '@nestjs/common';
import { TenancyModule } from '../tenancy/tenancy.module';
import { DatabaseService } from '../shared/database/database.service';
import { OrganisationController } from './organisation.controller';
import { OrganisationService } from './organisation.service';

@Module({
  imports: [TenancyModule],
  controllers: [OrganisationController],
  providers: [DatabaseService, OrganisationService],
  exports: [DatabaseService],
})
export class OrganisationModule {}