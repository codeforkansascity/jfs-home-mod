import { createApp } from 'vue';
import './assets/styles/style.scss';
import App from './App.vue';
import router, { axios } from './router';
import { createPinia } from 'pinia';
import * as icons from '@coreui/icons';
import { createApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { getAccessToken } from './composables/useAccessToken';

createApp(App)
  .use(router)
  .use(createPinia())
  .use(createApi({
    accessToken: getAccessToken,
    axios,
    basePath: import.meta.env.VITE_CMS_URL && import.meta.env.VITE_CMS_URL !== "."
      ? import.meta.env.VITE_CMS_URL
      : `${location.protocol}//${location.host}`,
  }))

  .provide('icons', icons)
  .mount('#app');
