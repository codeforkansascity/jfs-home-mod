<script setup lang="ts">
import { onMounted, ref } from 'vue';
import router from '@/router';
import { CBreadcrumb, CBreadcrumbItem } from '@coreui/vue';

const breadcrumbs = ref();

const getBreadcrumbs = () => {
  return router.currentRoute.value.matched
    .filter(route => !!route.name)
    .map((route) => {
      return {
        name: route.name,
        path: `${router.options.history.base}${route.path}`,
        params: router.currentRoute.value.params
      }
    });
};

router.afterEach(() => breadcrumbs.value = getBreadcrumbs());

onMounted(() => breadcrumbs.value = getBreadcrumbs());
</script>

<template>
  <CBreadcrumb class="my-0">
    <RouterLink custom v-for="item in breadcrumbs" :key="item" :to="item" v-slot="{ href }">
      <CBreadcrumbItem :href="href">
        {{ item.name }}
      </CBreadcrumbItem>
    </RouterLink>
  </CBreadcrumb>
</template>