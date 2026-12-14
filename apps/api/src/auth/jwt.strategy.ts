import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // Extract tenant ID from x-tenant-id header (existing approach)
    const tenantId = request.headers['x-tenant-id'] as string | undefined;

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!tenantId || !uuidPattern.test(tenantId)) {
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