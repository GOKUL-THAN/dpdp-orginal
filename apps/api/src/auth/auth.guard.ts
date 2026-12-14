import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { TenantContextService } from '../shared/tenant-context.service';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly tenantContext: TenantContextService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();

    // Extract tenant ID from JWT or request
    const tenantId = request.headers['x-tenant-id'] as string | undefined;

    if (!tenantId) {
      // No tenant context - deny access
      request['tenantId'] = undefined;
      request['correlationId'] = this.tenantContext.getCorrelationId();
      return false;
    }

    // Set tenant context for this request
    this.tenantContext.setTenantContext(tenantId);
    request['tenantId'] = tenantId;
    request['correlationId'] = this.tenantContext.getCorrelationId();

    return true;
  }
}