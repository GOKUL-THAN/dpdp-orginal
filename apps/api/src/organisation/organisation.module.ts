import { Module } from '@nestjs/common';
import { TenancyModule } from '../tenancy/tenancy.module';
import { DatabaseService } from '../shared/database/database.service';

@Module({
  imports: [TenancyModule],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class OrganisationModule {}