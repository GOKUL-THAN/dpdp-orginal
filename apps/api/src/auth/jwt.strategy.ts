import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // Extract tenant ID from x-tenant-id header (existing approach)
    const tenantId = request.headers['x-tenant-id'] as string | undefined;

    if (!tenantId) {
      request['tenantId'] = undefined;
      request['user'] = undefined;
      return false;
    }

    // Set tenant context
    request['tenantId'] = tenantId;
    request['user'] = { tenantId };

    return true;
  }
}