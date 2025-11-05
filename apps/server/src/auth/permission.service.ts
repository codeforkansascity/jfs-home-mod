import { Injectable } from "@nestjs/common";
import { PermissionsRegistry } from "./permissions.decorator";

@Injectable()
export class PermissionService {
  public use(perms: Array<string>): Array<string> {
    return perms.filter(i => PermissionsRegistry.has(i));
  }

  public getAll(): Array<string> {
    return Array.from(PermissionsRegistry).sort();
  }
}