import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const Roles = createParamDecorator(
  (requiredRoles: string | string[], context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    const userRoles: string[] = request['roles'] || [];

    const roleArray = Array.isArray(requiredRoles)
      ? requiredRoles
      : [requiredRoles];

    return roleArray.some((role: string) => userRoles.includes(role));
  },
);

export const Permissions = createParamDecorator(
  (requiredPermissions: string | string[], context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    const userPermissions: string[] = request['permissions'] || [];

    const permArray = Array.isArray(requiredPermissions)
      ? requiredPermissions
      : [requiredPermissions];

    return permArray.every((perm: string) => userPermissions.includes(perm));
  },
);