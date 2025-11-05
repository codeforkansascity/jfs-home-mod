import { AxiosInstance } from "axios";
import { App, Plugin } from "vue";
import { Configuration, ConfigurationParameters } from "../api";
import { __API_AXIOS, __API_CONFIGURATION } from "./useApi";

export interface ApiPluginOptions extends ConfigurationParameters {
  axios?: AxiosInstance;
}

export function createApi(options: ApiPluginOptions): Plugin {
  return {
    install(app: App) {
      const configuration = new Configuration(options);

      app.provide(__API_CONFIGURATION, configuration);
      app.provide(__API_AXIOS, options.axios);
    }
  };
}