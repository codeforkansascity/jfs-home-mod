<script setup lang="ts">
import logo from '@/assets/images/di.png';
import { RouteNames } from '@/router';
import { useSidebarStore } from '@/stores/sidebarStore';
import { CIcon } from '@coreui/icons-vue';
import { CImage, CNavGroup, CNavItem, CSidebar, CSidebarBrand, CSidebarHeader, CSidebarNav } from '@coreui/vue';
import { RouterLink } from 'vue-router';
import AppFooter from './AppFooter.vue';

const sidebar = useSidebarStore();
</script>

<template>
  <CSidebar
    class="border-end"
    colorScheme="dark"
    position="fixed"
    :visible="sidebar.visible"
    @visible-change="(value: boolean) => sidebar.toggleVisible(value)"
  >
    <CSidebarHeader class="border-bottom flex flex-column">
      <RouterLink custom :to="{ name: RouteNames.Home }" v-slot="{ href, navigate }">
        <CSidebarBrand v-bind="$attrs" as="a" class="mx-auto mb-4" :href="href" @click="navigate">
          <CImage class="logo-image" :src="logo" :height="178" />
        </CSidebarBrand>
      </RouterLink>
      <h3>Admin</h3>
    </CSidebarHeader>
    <CSidebarNav>
      <RouterLink custom :to="{ name: RouteNames.Applications.List }" v-slot="{ href, navigate, isActive }">
        <CNavItem as="div" :href="href" :active="isActive" @click="navigate">
          <CIcon customClassName="nav-icon" icon="cil-file"/>
          Applications
        </CNavItem>
      </RouterLink>
      <RouterLink custom :to="{ name: RouteNames.Organizations.List }" v-slot="{ href, navigate, isActive }">
        <CNavItem as="div" :href="href" :active="isActive" @click="navigate">
          <CIcon customClassName="nav-icon" icon="cil-building"/>
          Organizations
        </CNavItem>
      </RouterLink>
      <CNavGroup>
        <template #togglerContent>
          <CIcon customClassName="nav-icon" icon="cil-settings"/>
          Auth
        </template>
        <RouterLink custom :to="{ name: RouteNames.Auth.Users }" v-slot="{ href, navigate, isActive }">
          <CNavItem as="div" :href="href" :active="isActive" @click="navigate">
            Users
          </CNavItem>
        </RouterLink>
        <RouterLink custom :to="{ name: RouteNames.Auth.Roles }" v-slot="{ href, navigate, isActive }">
          <CNavItem as="div" :href="href" :active="isActive" @click="navigate">
            Roles
          </CNavItem>
        </RouterLink>
      </CNavGroup>
    </CSidebarNav>
    <AppFooter />
  </CSidebar>
</template>

<style lang="scss" scoped>
.logo-image {
  border-width: 2px;
  border-color: white;
  border-style: solid;
  border-radius: 100%;
}
</style>
