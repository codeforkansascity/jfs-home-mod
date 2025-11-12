import { useAccessToken, usePermissions } from "@/composables/useAccessToken";
import { isDefined } from "@vueuse/core";
import { RouteLocationNormalized, RouteLocationRaw } from "vue-router";
import { RouteNames } from ".";

export function AuthGuard(to: RouteLocationNormalized): boolean | RouteLocationRaw {
  // Allow access to login and public routes
  if (to.name === RouteNames.Login || to.meta.public) return true;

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