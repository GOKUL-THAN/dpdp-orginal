import { Injectable, CLSService } from '@nestjs/common';
import { Connection } from 'typeorm';

@Injectable()
export class TenantContextService {
  constructor(private readonly cls: CLSService, private readonly connection: Connection) {}

  setTenantContext(tenantId: string | undefined): void {
    this.cls.set('tenantId', tenantId);
    this.cls.set('currentTenantId', tenantId);

    if (tenantId) {
      this.connection.query(`SET LOCAL app.current_tenant_id = '${tenantId}'`);
    } else {
      this.connection.query(`RESET LOCAL app.current_tenant_id`);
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