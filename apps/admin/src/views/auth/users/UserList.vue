<script lang="ts" setup>
import Pagination from '@/components/Pagination.vue';
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import { CButton, CCol, CContainer, CFormCheck, CRow, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/vue';
import { AuthApi, UserDto } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const authApi = useApi(AuthApi);
const { send } = useToasts();

const users = ref<Array<UserDto>>([]);
const page = ref(1);
const limit = 100;
const total = ref(0);

const totalPages = computed(() => Math.ceil(total.value / limit));

const loadUsers = async () => {
  try {
    const response = await authApi.listUsers({
      take: limit,
      skip: limit * (page.value - 1)
    });

    users.value = response.data.results;
    total.value = response.data.total;
  } catch (error) {
    send({ color: 'danger', content: 'Error loading users' });
    console.error('Error fetching users:', error);
  }
};
watch(page, () => loadUsers(), { immediate: true });

const navigateToUser = (userId: string) => router.push({ name: RouteNames.Auth.EditUser, params: { userId }});
</script>

<template>
  <CContainer fluid class="px-4">
    <CRow class="mt-4 mb-3 align-items-center">
      <CCol>
        <h4 class="mb-0">Users</h4>
      </CCol>
      <CCol class="text-end">
        <RouterLink :to="{ name: RouteNames.Auth.NewUser }" custom v-slot="{ href, navigate }">
          <CButton color="primary" variant="outline" @click="navigate" :href="href">
            New User
          </CButton>
        </RouterLink>
      </CCol>
    </CRow>
    <CRow>
      <CCol>
        <CTable hover>
          <CTableHead>
            <CTableRow>
              <CTableHeaderCell>Username</CTableHeaderCell>
              <CTableHeaderCell>Role</CTableHeaderCell>
              <CTableHeaderCell>Super User</CTableHeaderCell>
              <CTableHeaderCell>Created At</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow v-for="user in users" :key="user.id" @click="navigateToUser(user.id)">
              <CTableDataCell>{{ user.username }}</CTableDataCell>
              <CTableDataCell>{{ user.role?.name || '-' }}</CTableDataCell>
              <CTableDataCell>
                <CFormCheck :model-value="user.isSuperUser" disabled />
              </CTableDataCell>
              <CTableDataCell>{{ user.createdAt }}</CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCol>
    </CRow>
    <!-- Pagination Controls -->
    <CRow>
      <CCol>
        <CRow class="mt-4">
          <CCol>
            <Pagination v-model="page" :pages="totalPages" />
          </CCol>
        </CRow>
      </CCol>
    </CRow>
  </CContainer>
</template>
