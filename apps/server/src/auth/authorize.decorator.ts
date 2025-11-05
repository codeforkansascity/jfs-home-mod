import { applyDecorators, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { PermissionGuard } from "./permission.guard";
import { Permissions } from "./permissions.decorator";

export function Authorize(...requiredPermissions: Array<string>) {
  const decorators = [UseGuards(JwtAuthGuard, PermissionGuard)];

  if (requiredPermissions.length) {
    decorators.push(Permissions(...requiredPermissions));
  }

  return applyDecorators(...decorators);
}