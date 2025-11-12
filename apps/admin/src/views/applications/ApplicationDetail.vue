<script setup lang="ts">
import { useConfirm } from '@/composables/useConfirm';
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import {
  CContainer, CRow, CCol, CCard, CCardHeader, CCardBody,
  CButton, CForm, CFormSelect, CTable, CTableBody, CTableDataCell,
  CTableHeaderCell, CTableHead, CTableRow, CBadge
} from '@coreui/vue';
import { ApplicationsApi, ApplicationDto, UpdateApplicationDtoStatusEnum } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { whenever } from '@vueuse/core';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

interface ApplicationDetailProps {
  id: string;
}
const { id } = defineProps<ApplicationDetailProps>();

const router = useRouter();
const applicationsApi = useApi(ApplicationsApi);
const { send } = useToasts();
const { confirm } = useConfirm();

const application = ref<ApplicationDto | null>(null);
const form = reactive({
  status: ''
});

whenever(() => id, async (_id) => {
  try {
    const response = await applicationsApi.getApplication({ id: _id });
    application.value = response.data;
    form.status = response.data.status;
  } catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to load application' });
  }
}, { immediate: true });

const handleSubmit = async () => {
  try {
    await applicationsApi.updateApplication({
      id,
      updateApplicationDto: {
        status: form.status as UpdateApplicationDtoStatusEnum
      }
    });

    send({ color: 'success', content: 'Successfully updated application' });
    router.push({ name: RouteNames.Applications.List });
  } catch (error) {
    console.error('Error updating application', error);
    send({ color: 'danger', content: 'Failed to update application. Please try again.' });
  }
};

const onDelete = async () => {
  if (!(await confirm('Are you sure you want to delete this application?', 'Confirm Delete'))) {
    return;
  }

  try {
    await applicationsApi.removeApplication({ id });
    send({ color: 'success', content: 'Successfully deleted application'});
    router.replace({ name: RouteNames.Applications.List });
  } catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to delete application. Please try again.' });
  }
};

const onRematch = async () => {
  try {
    const response = await applicationsApi.rematchApplication({ id });
    application.value = response.data;
    send({ color: 'success', content: 'Successfully re-matched application' });
  } catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to re-match application.' });
  }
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
</script>

<template>
  <CContainer fluid class="px-4">
    <CRow class="mt-4 mb-3">
      <CCol>
        <h4 class="mb-0">Application Details</h4>
      </CCol>
    </CRow>

    <div v-if="application">
      <CRow>
        <CCol :lg="8">
          <!-- Contact Information -->
          <CCard class="mb-4">
            <CCardHeader class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0">Applicant Information</h5>
              <CBadge :color="getStatusColor(application.status)">
                {{ application.status.replace('_', ' ').toUpperCase() }}
              </CBadge>
            </CCardHeader>
            <CCardBody>
              <CRow class="mb-2">
                <CCol :sm="3"><strong>Name:</strong></CCol>
                <CCol>{{ application.firstName }} {{ application.lastName }}</CCol>
              </CRow>
              <CRow class="mb-2">
                <CCol :sm="3"><strong>Email:</strong></CCol>
                <CCol><a :href="`mailto:${application.email}`">{{ application.email }}</a></CCol>
              </CRow>
              <CRow class="mb-2">
                <CCol :sm="3"><strong>Phone:</strong></CCol>
                <CCol><a :href="`tel:${application.phone}`">{{ application.phone }}</a></CCol>
              </CRow>
              <CRow class="mb-2">
                <CCol :sm="3"><strong>Address:</strong></CCol>
                <CCol>
                  {{ application.street }}<br v-if="application.addressLine2" />
                  <span v-if="application.addressLine2">{{ application.addressLine2 }}<br /></span>
                  {{ application.city }}, {{ application.state }} {{ application.zip }}
                </CCol>
              </CRow>
              <CRow class="mb-2">
                <CCol :sm="3"><strong>Submitted:</strong></CCol>
                <CCol>{{ new Date(application.submittedAt || application.createdAt).toLocaleString() }}</CCol>
              </CRow>
            </CCardBody>
          </CCard>

          <!-- Household Information -->
          <CCard class="mb-4">
            <CCardHeader>
              <h5 class="mb-0">Household Information</h5>
            </CCardHeader>
            <CCardBody>
              <CRow class="mb-2">
                <CCol :sm="4"><strong>Home Ownership:</strong></CCol>
                <CCol>{{ application.homeOwnership === 'own' ? 'Own' : 'Rent' }}</CCol>
              </CRow>
              <CRow class="mb-2">
                <CCol :sm="4"><strong>Annual Income:</strong></CCol>
                <CCol>${{ application.annualIncome.toLocaleString() }}</CCol>
              </CRow>
              <CRow class="mb-2">
                <CCol :sm="4"><strong>Household Size:</strong></CCol>
                <CCol>{{ application.householdCount }}</CCol>
              </CRow>

              <div v-if="application.householdMembers && application.householdMembers.length > 0" class="mt-4">
                <h6>Household Members</h6>
                <CTable small>
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>Name</CTableHeaderCell>
                      <CTableHeaderCell>Date of Birth</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    <CTableRow v-for="member in application.householdMembers" :key="member.id">
                      <CTableDataCell>{{ member.name }}</CTableDataCell>
                      <CTableDataCell>{{ member.dateOfBirth }}</CTableDataCell>
                    </CTableRow>
                  </CTableBody>
                </CTable>
              </div>
            </CCardBody>
          </CCard>

          <!-- Repair Description -->
          <CCard class="mb-4">
            <CCardHeader>
              <h5 class="mb-0">Repair Description</h5>
            </CCardHeader>
            <CCardBody>
              <p style="white-space: pre-wrap;">{{ application.repairDescription }}</p>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol :lg="4">
          <!-- Status Update -->
          <CCard class="mb-4">
            <CCardHeader>
              <h5 class="mb-0">Update Status</h5>
            </CCardHeader>
            <CCardBody>
              <CForm @submit.prevent="handleSubmit">
                <CFormSelect v-model="form.status" label="Status" class="mb-3">
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="matched">Matched</option>
                  <option value="contacted">Contacted</option>
                  <option value="completed">Completed</option>
                </CFormSelect>

                <div class="d-grid gap-2">
                  <CButton type="submit" color="primary">
                    Save Changes
                  </CButton>
                  <CButton color="info" variant="outline" @click="onRematch" type="button">
                    Re-match Organizations
                  </CButton>
                  <CButton color="danger" variant="outline" @click="onDelete" type="button">
                    Delete Application
                  </CButton>
                </div>
              </CForm>
            </CCardBody>
          </CCard>

          <!-- Matched Organizations -->
          <CCard>
            <CCardHeader>
              <h5 class="mb-0">Matched Organizations</h5>
            </CCardHeader>
            <CCardBody>
              <div v-if="application.organizations && application.organizations.length > 0">
                <div
                  v-for="org in application.organizations"
                  :key="org.id"
                  class="mb-3 pb-3 border-bottom"
                >
                  <h6 class="text-primary">{{ org.name }}</h6>
                  <p class="mb-1 small">
                    <strong>Phone:</strong> {{ org.phone }}
                  </p>
                  <p class="mb-0 small">
                    <strong>Email:</strong> {{ org.email }}
                  </p>
                </div>
              </div>
              <p v-else class="text-muted mb-0">No organizations matched</p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  </CContainer>
</template>
