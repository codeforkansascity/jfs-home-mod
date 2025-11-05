import { SetMetadata } from '@nestjs/common';

export const PermissionsRegistry = new Set<string>();
export const PERMISSIONS_KEY = 'required_permissions';
export const Permissions = (...permissions: string[]) => {
  for(const perm of permissions) {
    PermissionsRegistry.add(perm);
  }
  return SetMetadata(PERMISSIONS_KEY, permissions);
}
  
