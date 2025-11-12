<script setup lang="ts">
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CContainer, CRow,
  CSpinner
} from '@coreui/vue';
import { ApplicationDto, ApplicationsApi } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { onMounted, ref } from 'vue';

interface ApplicationResultProps {
  id: string
}
const { id } = defineProps<ApplicationResultProps>();

const applicationsApi = useApi(ApplicationsApi);
const application = ref<ApplicationDto | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
  try {
    const result = await applicationsApi.getApplication({ id });
    application.value = result.data;
  } catch (err: any) {
    console.error('Failed to load application:', err);
    error.value = 'Failed to load application details.';
  } finally {
    loading.value = false;
  }
});

function printPage() {
  window.print();
}
</script>

<template>
  <div class="min-vh-100 bg-light py-5">
    <CContainer>
      <CRow class="justify-content-center">
        <CCol :lg="10">
          <CCard v-if="loading" class="text-center p-5">
            <CSpinner color="primary" />
            <p class="mt-3">Loading application details...</p>
          </CCard>

          <CAlert v-else-if="error" color="danger">
            {{ error }}
          </CAlert>

          <div v-else-if="application">
            <CCard class="mb-4">
              <CCardHeader class="bg-success text-white">
                <h2 class="mb-0">Application Submitted Successfully!</h2>
              </CCardHeader>
              <CCardBody class="p-4">
                <div class="mb-4">
                  <h4>Thank you, {{ application.firstName }} {{ application.lastName }}!</h4>
                  <p class="mb-0">
                    Your application has been submitted and we've matched you with organizations
                    that can help with your home modification needs.
                  </p>
                </div>

                <div class="mb-4">
                  <p><strong>Application ID:</strong> {{ application.id }}</p>
                  <p><strong>Submitted:</strong> {{ new Date(application.submittedAt || '').toLocaleString() }}</p>
                  <p class="mb-0">
                    <strong>Status:</strong>
                    <span class="badge bg-primary ms-2">{{ application.status }}</span>
                  </p>
                </div>

                <CAlert color="info">
                  <strong>Next Steps:</strong> Please contact the organizations listed below.
                  They have been notified of your application and can help with your home modification needs.
                  Keep your Application ID for reference.
                </CAlert>
              </CCardBody>
            </CCard>

            <!-- Matched Organizations -->
            <div v-if="application.organizations && application.organizations.length > 0">
              <h3 class="mb-3">Matched Organizations</h3>
              <p class="mb-4">
                Based on your needs, we've matched you with the following organizations:
              </p>

              <CCard
                v-for="org in application.organizations"
                :key="org.id"
                class="mb-3"
              >
                <CCardBody class="p-4">
                  <div class="d-flex align-items-start">
                    <div v-if="org.logoUrl" class="me-3">
                      <img
                        :src="org.logoUrl"
                        :alt="org.name"
                        style="max-width: 80px; max-height: 80px;"
                      />
                    </div>
                    <div class="flex-grow-1">
                      <h4 class="text-primary mb-2">{{ org.name }}</h4>
                      <p class="mb-3">{{ org.description }}</p>

                      <div class="row">
                        <div class="col-md-6 mb-2">
                          <strong>Phone:</strong>
                          <a :href="`tel:${org.phone}`" class="ms-2">{{ org.phone }}</a>
                        </div>
                        <div class="col-md-6 mb-2">
                          <strong>Email:</strong>
                          <a :href="`mailto:${org.email}`" class="ms-2">{{ org.email }}</a>
                        </div>
                        <div v-if="org.website" class="col-12">
                          <strong>Website:</strong>
                          <a :href="org.website" target="_blank" rel="noopener noreferrer" class="ms-2">
                            {{ org.website }}
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </CCardBody>
              </CCard>
            </div>

            <CAlert v-else color="warning">
              <strong>No matches found.</strong> We couldn't automatically match your application
              with any organizations. Please contact us directly for assistance.
            </CAlert>

            <!-- Action Buttons -->
            <div class="d-flex gap-2 mt-4 print-hide">
              <CButton color="primary" @click="printPage">
                Print This Page
              </CButton>
              <CButton color="secondary" variant="outline" @click="$router.push('/')">
                Return to Home
              </CButton>
            </div>
          </div>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>

<style scoped>
.bg-light {
  background-color: #f8f9fa !important;
}

@media print {
  .print-hide {
    display: none !important;
  }
}
</style>
