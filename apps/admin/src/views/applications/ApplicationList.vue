<script setup lang="ts">
import Pagination from '@/components/Pagination.vue';
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import {
  CContainer, CRow, CCol, CTable, CTableHead, CTableHeaderCell,
  CTableBody, CTableRow, CTableDataCell, CBadge, CFormSelect
} from '@coreui/vue';
import { ApplicationsApi, ApplicationDto } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const applicationsApi = useApi(ApplicationsApi);
const { send } = useToasts();

const applications = ref<Array<ApplicationDto>>([]);
const page = ref(1);
const limit = 50;
const total = ref(0);
const statusFilter = ref<string>('');

const totalPages = computed(() => Math.ceil(total.value / limit));

const loadApplications = async () => {
  try {
    const params: any = {
      take: limit,
      skip: limit * (page.value - 1),
    };

    if (statusFilter.value) {
      params.status = statusFilter.value;
    }

    const response = await applicationsApi.listApplications(params);

    applications.value = response.data.results;
    total.value = response.data.total;
  } catch (error) {
    send({ color: 'danger', content: 'Error loading applications' });
    console.error('Error fetching applications:', error);
  }
};

watch([page, statusFilter], () => loadApplications(), { immediate: true });

const navigateToApplication = (id: string) => {
  router.push({ name: RouteNames.Applications.Detail, params: { id } });
};

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    submitted: 'info',
    under_review: 'warning',
    matched: 'success',
    contacted: 'primary',
    completed: 'secondary'
  };
  return colors[status] || 'secondary';
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};
</script>

<template>
  <CContainer fluid class="px-4">
    <CRow class="mt-4 mb-3 align-items-center">
      <CCol>
        <h4 class="mb-0">Applications</h4>
      </CCol>
      <CCol :md="3" class="text-end">
        <CFormSelect v-model="statusFilter" size="sm">
          <option value="">All Statuses</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under Review</option>
          <option value="matched">Matched</option>
          <option value="contacted">Contacted</option>
          <option value="completed">Completed</option>
        </CFormSelect>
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
              <CTableHeaderCell>City</CTableHeaderCell>
              <CTableHeaderCell>Status</CTableHeaderCell>
              <CTableHeaderCell>Submitted</CTableHeaderCell>
              <CTableHeaderCell>Organizations</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow
              v-for="app in applications"
              :key="app.id"
              @click="navigateToApplication(app.id)"
              style="cursor: pointer"
            >
              <CTableDataCell>{{ app.firstName }} {{ app.lastName }}</CTableDataCell>
              <CTableDataCell>{{ app.email }}</CTableDataCell>
              <CTableDataCell>{{ app.phone }}</CTableDataCell>
              <CTableDataCell>{{ app.city }}, {{ app.state }}</CTableDataCell>
              <CTableDataCell>
                <CBadge :color="getStatusColor(app.status)">
                  {{ app.status.replace('_', ' ').toUpperCase() }}
                </CBadge>
              </CTableDataCell>
              <CTableDataCell>{{ formatDate(app.submittedAt || app.createdAt) }}</CTableDataCell>
              <CTableDataCell>{{ app.organizations?.length || 0 }}</CTableDataCell>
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
