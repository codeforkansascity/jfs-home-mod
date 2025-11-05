import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthUserDto } from "./auth.dto";
import { PERMISSIONS_KEY } from "./permissions.decorator";

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) { }

  public canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as AuthUserDto;

    if (!user) {
      throw new ForbiddenException('Unauthenticated request');
    }

    if (user.isSuperUser) {
      return true;
    }
    if (requiredPermissions.every(perm => user.permissions.includes(perm))) {
      return true;
    }

    throw new ForbiddenException('Insufficient permissions');
  }
}