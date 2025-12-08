<script setup lang="ts">
import Pagination from '@/components/Pagination.vue';
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import {
  CButton, CCol, CContainer, CRow, CTable, CTableBody,
  CTableDataCell, CTableHead, CTableHeaderCell, CTableRow, CBadge
} from '@coreui/vue';
import { OrganizationDto, OrganizationsApi } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const organizationsApi = useApi(OrganizationsApi);
const { send } = useToasts();

const organizations = ref<Array<OrganizationDto>>([]);
const page = ref(1);
const limit = 100;
const total = ref(0);

const totalPages = computed(() => Math.ceil(total.value / limit));

const loadOrganizations = async () => {
  try {
    const response = await organizationsApi.listOrganizations({
      take: limit,
      skip: limit * (page.value - 1)
    });

    organizations.value = response.data.results;
    total.value = response.data.total;
  } catch (error) {
    send({ color: 'danger', content: 'Error loading organizations' });
    console.error('Error fetching organizations:', error);
  }
};

watch(page, () => loadOrganizations(), { immediate: true });

const navigateToOrganization = (id: string) => {
  router.push({ name: RouteNames.Organizations.Edit, params: { id } });
};
</script>

<template>
  <CContainer fluid class="px-4">
    <CRow class="mt-4 mb-3 align-items-center">
      <CCol>
        <h4 class="mb-0">Organizations</h4>
      </CCol>
      <CCol class="text-end">
        <RouterLink :to="{ name: RouteNames.Organizations.New }" custom v-slot="{ href, navigate }">
          <CButton color="primary" variant="outline" @click="navigate" :href="href">
            New Organization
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
              <CTableHeaderCell>Email</CTableHeaderCell>
              <CTableHeaderCell>Phone</CTableHeaderCell>
              <CTableHeaderCell>Service Area</CTableHeaderCell>
              <CTableHeaderCell>Status</CTableHeaderCell>
              <CTableHeaderCell>Created</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow
              v-for="org in organizations"
              :key="org.id"
              @click="navigateToOrganization(org.id)"
              style="cursor: pointer"
            >
              <CTableDataCell>{{ org.name }}</CTableDataCell>
              <CTableDataCell>{{ org.email }}</CTableDataCell>
              <CTableDataCell>{{ org.phone }}</CTableDataCell>
              <CTableDataCell>{{ org.serviceArea || '-' }}</CTableDataCell>
              <CTableDataCell>
                <CBadge :color="org.isActive ? 'success' : 'secondary'">
                  {{ org.isActive ? 'Active' : 'Inactive' }}
                </CBadge>
              </CTableDataCell>
              <CTableDataCell>{{ new Date(org.createdAt).toLocaleDateString() }}</CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCol>
    </CRow>
    <CRow v-if="totalPages > 1">
      <CCol>
        <Pagination v-model="page" :pages="totalPages" />
      </CCol>
    </CRow>
  </CContainer>
</template>
