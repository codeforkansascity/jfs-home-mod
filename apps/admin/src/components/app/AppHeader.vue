<script setup lang="ts">
import AppBreadcrumb from '@/components/app/AppBreadcrumb.vue';
import { useAccessToken, useUsername } from '@/composables/useAccessToken';
import { RouteNames } from '@/router';
import { useSidebarStore } from '@/stores/sidebarStore';
import { CIcon } from '@coreui/icons-vue';
import { CCol, CContainer, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CHeader, CHeaderBrand, CHeaderToggler, CRow } from '@coreui/vue';
import { AuthApi } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const headerClassNames = ref('mb-4 p-0');
const sidebar = useSidebarStore();
const username = useUsername();
const authApi = useApi(AuthApi);
const accessToken = useAccessToken();

onMounted(() => {
  document.addEventListener('scroll', () => {
    if (document.documentElement.scrollTop > 0) {
      headerClassNames.value = 'mb-4 p-0 shadow-sm'
    } else {
      headerClassNames.value = 'mb-4 p-0'
    }
  })
})

const onLogout = async () => {
  try {
    await authApi.logoutAuth();
  }
  catch (error) {
    console.error(error);
  }

  accessToken.value = null;
  router.push({ name: RouteNames.Login });
}
</script>

<template>
  <CHeader position="sticky" :class="headerClassNames">
    <CContainer class="border-bottom px-4" fluid>
      <CRow class="flex-grow-1 align-items-center">
        <CCol>
          <CHeaderToggler @click="sidebar.toggleVisible()" style="margin-inline-start: -14px">
            <CIcon icon="cil-menu" size="lg" />
          </CHeaderToggler>
          <CHeaderBrand>Atlas9 Admin</CHeaderBrand>
        </CCol>
        <CCol xs="auto">
          <CDropdown>
            <CDropdownToggle :navLink="false">{{ username }}</CDropdownToggle>
            <CDropdownMenu>
              <CDropdownItem href="#" @click="onLogout">Logout</CDropdownItem>
            </CDropdownMenu>
          </CDropdown>
        </CCol>
      </CRow>
    </CContainer>
    <CContainer class="px-4" fluid>
      <AppBreadcrumb />
    </CContainer>
  </CHeader>
</template>
