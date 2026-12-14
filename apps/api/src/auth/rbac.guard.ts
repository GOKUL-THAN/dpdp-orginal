import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { TenantContextService } from '../shared/tenant-context.service';
import { Observable } from 'rxjs';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private readonly tenantContext: TenantContextService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const requiredRoles = request.headers['x-required-roles'] as string | undefined;
    const requiredPermissions = request.headers['x-required-permissions'] as string | undefined;

    // Check tenant isolation first
    const tenantId = this.tenantContext.getTenantId();
    request['tenantId'] = tenantId;

    if (!tenantId) {
      request['roles'] = [];
      request['permissions'] = [];
      return false;
    }

    // Get user roles from request (set by auth middleware)
    const userRoles: string[] = request['roles'] || [];
    const userPermissions: string[] = request['permissions'] || [];

    // If x-required-roles header is set, require specific roles
    if (requiredRoles) {
      const requiredRoleArray = requiredRoles.split(',').map((r: string) => r.trim());
      const hasRequiredRole = requiredRoleArray.some((role: string) => userRoles.includes(role));

      if (!hasRequiredRole) {
        return false;
      }
    }

    // ABAC: check permissions
    if (requiredPermissions) {
      const requiredPermArray = requiredPermissions.split(',').map((p: string) => p.trim());
      const hasAllPermissions = requiredPermArray.every((perm: string) => userPermissions.includes(perm));

      if (!hasAllPermissions) {
        return false;
      }
    }

    // Store for later use
    request['roles'] = userRoles;
    request['permissions'] = userPermissions;

    return true;
  }
}