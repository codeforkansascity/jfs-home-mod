import { RemovableRef, useLocalStorage } from "@vueuse/core";
import { useJwt } from "@vueuse/integrations/useJwt";
import { computed, Ref } from "vue";

const SessionKey = 'admin:access-token';

export function getAccessToken(): string {
  return localStorage.getItem(SessionKey) || '';
}

export function useAccessToken(): RemovableRef<string> {
  const accessToken = useLocalStorage<string>(SessionKey, null);
  return accessToken;
}

export function useUsername(): Ref<string> {
  const accessToken = useAccessToken();
  const { payload } = useJwt<any>(accessToken);
  return computed(() => payload.value?.username);
}

export function useRole(): Ref<string> {
  const accessToken = useAccessToken();
  const { payload } = useJwt<any>(accessToken);
  return computed(() => payload.value?.role);
}

export function usePermissions(): Ref<Array<string>> {
  const accessToken = useAccessToken();
  const { payload } = useJwt<any>(accessToken);
  return computed(() => payload.value?.permissions);
}