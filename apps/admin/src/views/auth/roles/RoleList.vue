<script lang="ts" setup>
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import { CButton, CCol, CContainer, CRow, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/vue';
import { AuthApi, RoleDto } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const authApi = useApi(AuthApi);
const { send } = useToasts();

const roles = ref<Record<string, RoleDto>>({});

const loadRoles = async () => {
  try {
    let _roles = [] as Array<RoleDto>;
    let _total = 1;

    while (_roles.length < _total) {
      const response = await authApi.listRoles({ take: 100, skip: _roles.length });
      _roles = _roles.concat(response.data.results);
      _total = response.data.total;
    }

    roles.value = _roles.reduce((dict, role) => {
      dict[role.id] = role;
      return dict;
    }, {} as Record<string, RoleDto>);
  }
  catch(error) {
    send({ color: 'danger', content: 'Error loading roles' });
    console.error('Error fetching roles:', error);
  }
}
onMounted(() => loadRoles());

const navigateToRole = (roleId: string) => router.push({ name: RouteNames.Auth.EditRole, params: { roleId }})
</script>

<template>
  <CContainer fluid class="px-4">
    <CRow class="mt-4 mb-3 align-items-center">
      <CCol>
        <h4 class="mb-0">Roles</h4>
      </CCol>
      <CCol class="text-end">
        <RouterLink :to="{ name: RouteNames.Auth.NewRole }" custom v-slot="{ href, navigate }">
          <CButton color="primary" variant="outline" @click="navigate" :href="href">
            New Role
          </CButton>
        </RouterLink>
      </CCol>
    </CRow>
    <CRow>
      <CCol>
        <CTable hover>
          <CTableHead>
            <CTableRow>
              <CTableHeaderCell>Name</CTableHeaderCell>
              <CTableHeaderCell>Created At</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow v-for="role in roles" :key="role.id" @click="navigateToRole(role.id)">
              <CTableDataCell>{{ role.name }}</CTableDataCell>
              <CTableDataCell>{{ role.createdAt }}</CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCol>
    </CRow>
  </CContainer>
</template>
