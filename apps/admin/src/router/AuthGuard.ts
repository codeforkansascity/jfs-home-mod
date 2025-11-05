import { useAccessToken, usePermissions } from "@/composables/useAccessToken";
import { isDefined } from "@vueuse/core";
import { RouteLocationNormalized, RouteLocationRaw } from "vue-router";
import { RouteNames } from ".";

export function AuthGuard(to: RouteLocationNormalized): boolean | RouteLocationRaw {
  if (to.name === RouteNames.Login) return true;

  const accessToken = useAccessToken();
  const permissions = usePermissions();
  const requiredPermissions = to.meta.permissions as Array<string>;

  if (!isDefined(accessToken)) {
    return { name: RouteNames.Login };
  }
  if (requiredPermissions && !requiredPermissions.some(perm => permissions.value.includes(perm))) {
    return false;
  }

  return true;
}