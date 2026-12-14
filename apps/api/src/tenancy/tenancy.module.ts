import { Module } from '@nestjs/common';
import { TenantContextService } from '../shared/tenant-context.service';
import { DatabaseService } from '../shared/database/database.service';

@Module({
  providers: [TenantContextService, DatabaseService],
  exports: [TenantContextService, DatabaseService],
})
export class TenancyModule {}