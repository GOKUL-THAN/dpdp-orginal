import { ClsService } from 'nestjs-cls';
import { Injectable } from '@nestjs/common';
import { Connection as TypeOrmConnection } from 'typeorm';

@Injectable()
export class TenantContextService {
  constructor(private readonly cls: ClsService, private readonly typeOrmConnection: TypeOrmConnection) {}

  setTenantContext(tenantId: string | undefined): void {
    this.cls.set('tenantId', tenantId);
    this.cls.set('currentTenantId', tenantId);

    if (tenantId) {
      this.typeOrmConnection.query(`SET LOCAL app.current_tenant_id = '${tenantId}'`);
    } else {
      this.typeOrmConnection.query(`RESET LOCAL app.current_tenant_id`);
    }
  }

  getTenantId(): string | undefined {
    return this.cls.get('tenantId');
  }

  getCorrelationId(): string {
    return this.cls.get('correlationId') || 'unknown';
  }

  setRequestContext(context: { tenantId?: string; correlationId?: string }): void {
    if (context.tenantId !== undefined) {
      this.setTenantContext(context.tenantId);
    }
    if (context.correlationId) {
      this.cls.set('correlationId', context.correlationId);
    }
  }
}