import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    console.log('req.user for RolesGuard:', req.user);

    const user = req.user;
    const userRoles = (user?.roles || []).map((r: any) => (typeof r === 'string' ? r.toUpperCase() : (r.name ? r.name.toUpperCase() : '')));
    return requiredRoles.some((rr) => userRoles.includes(rr));
  }
}
