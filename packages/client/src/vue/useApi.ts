import { AxiosInstance } from "axios";
import { inject } from "vue";
import { Configuration } from "../api";
import { BaseAPI } from "../api/base";

export const __API_CONFIGURATION = Symbol('API_CONFIGURATION');
export const __API_AXIOS = Symbol('API_AXIOS');

/**
 * Gets the api configuration that was registered with the plugin.
 */
export function useApiConfiguration(): Configuration {
  const configuration = inject<Configuration>(__API_CONFIGURATION);
  if (!configuration) {
    throw new Error('Unable to load api configuration. Have you added the Atlas9CmsPlugin to the app?');
  }

  return configuration;
}

/**
 * Creates an instance of the provided API class with the configuration provided by the plugin.
 */
export function useApi<T extends BaseAPI>(ApiClass: new (configuration?: Configuration, basePath?: string, axios?: AxiosInstance) => T): T {
  const configuration = useApiConfiguration();
  const axios = inject<AxiosInstance>(__API_AXIOS);

  const api = new ApiClass(configuration, undefined, axios);

  return api as T;
}