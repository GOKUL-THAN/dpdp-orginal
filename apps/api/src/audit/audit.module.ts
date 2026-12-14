import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { TenancyModule } from '../tenancy/tenancy.module';

@Module({
  imports: [TenancyModule],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}