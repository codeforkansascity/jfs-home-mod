<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { ApplicationsApi } from '@dimensional-innovations/admin-template-client';
import {
  CContainer, CRow, CCol, CCard, CCardHeader, CCardBody,
  CForm, CFormInput, CFormTextarea, CFormSelect, CButton,
  CSpinner, CAlert
} from '@coreui/vue';
import { RouteNames } from '@/router';

const router = useRouter();
const applicationsApi = useApi(ApplicationsApi);
const loading = ref(false);
const error = ref<string | null>(null);

const form = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  repairDescription: '',
  homeOwnership: 'own' as 'own' | 'rent',
  annualIncome: 0,
  householdCount: 1,
  householdMembers: [] as Array<{ name: string; dateOfBirth: string }>,
  street: '',
  addressLine2: '',
  city: '',
  state: 'MO',
  zip: '',
});

async function submitForm() {
  loading.value = true;
  error.value = null;

  try {
    const result = await applicationsApi.createApplication({
      createApplicationDto: form
    });

    router.push({
      name: RouteNames.ApplicationResult,
      params: { id: result.data.id }
    });
  } catch (err: any) {
    console.error('Failed to submit application:', err);
    error.value = 'Failed to submit application. Please try again.';
  } finally {
    loading.value = false;
  }
}

function addHouseholdMember() {
  form.householdMembers.push({ name: '', dateOfBirth: '' });
}

function removeHouseholdMember(index: number) {
  form.householdMembers.splice(index, 1);
}
</script>

<template>
  <div class="min-vh-100 bg-light py-5">
    <CContainer>
      <CRow class="justify-content-center">
        <CCol :lg="10">
          <CCard>
            <CCardHeader class="bg-primary text-white">
              <h2 class="mb-0">Home Modification Application</h2>
              <p class="mb-0 mt-2">Home Modification Coalition of Kansas City</p>
            </CCardHeader>
            <CCardBody class="p-4">
              <CAlert v-if="error" color="danger" dismissible @close="error = null">
                {{ error }}
              </CAlert>

              <CForm @submit.prevent="submitForm">
                <!-- Contact Information -->
                <h4 class="mb-3 text-primary">Contact Information</h4>
                <CRow class="mb-4">
                  <CCol :md="6" class="mb-3">
                    <CFormInput
                      v-model="form.firstName"
                      label="First Name"
                      required
                      placeholder="Enter first name"
                    />
                  </CCol>
                  <CCol :md="6" class="mb-3">
                    <CFormInput
                      v-model="form.lastName"
                      label="Last Name"
                      required
                      placeholder="Enter last name"
                    />
                  </CCol>
                  <CCol :md="6" class="mb-3">
                    <CFormInput
                      v-model="form.phone"
                      label="Phone Number"
                      type="tel"
                      required
                      placeholder="(555) 123-4567"
                    />
                  </CCol>
                  <CCol :md="6" class="mb-3">
                    <CFormInput
                      v-model="form.email"
                      label="Email Address"
                      type="email"
                      required
                      placeholder="your.email@example.com"
                    />
                  </CCol>
                </CRow>

                <!-- Repair Description -->
                <h4 class="mb-3 text-primary">Repair Details</h4>
                <CRow class="mb-4">
                  <CCol :cols="12" class="mb-3">
                    <CFormTextarea
                      v-model="form.repairDescription"
                      label="Description of Repairs Needed"
                      rows="5"
                      required
                      placeholder="Please describe the repairs or modifications you need. Include details about accessibility needs, safety concerns, or specific home improvements."
                      text="Be as specific as possible to help us match you with the right organization."
                    />
                  </CCol>
                </CRow>

                <!-- Address -->
                <h4 class="mb-3 text-primary">Address</h4>
                <CRow class="mb-4">
                  <CCol :cols="12" class="mb-3">
                    <CFormInput
                      v-model="form.street"
                      label="Street Address"
                      required
                      placeholder="123 Main Street"
                    />
                  </CCol>
                  <CCol :cols="12" class="mb-3">
                    <CFormInput
                      v-model="form.addressLine2"
                      label="Address Line 2 (Optional)"
                      placeholder="Apt, Suite, Unit, etc."
                    />
                  </CCol>
                  <CCol :md="6" class="mb-3">
                    <CFormInput
                      v-model="form.city"
                      label="City"
                      required
                      placeholder="Kansas City"
                    />
                  </CCol>
                  <CCol :md="3" class="mb-3">
                    <CFormInput
                      v-model="form.state"
                      label="State"
                      required
                      placeholder="MO"
                      maxlength="2"
                    />
                  </CCol>
                  <CCol :md="3" class="mb-3">
                    <CFormInput
                      v-model="form.zip"
                      label="ZIP Code"
                      required
                      placeholder="64101"
                    />
                  </CCol>
                </CRow>

                <!-- Household Information -->
                <h4 class="mb-3 text-primary">Household Information</h4>
                <CRow class="mb-4">
                  <CCol :md="6" class="mb-3">
                    <CFormSelect
                      v-model="form.homeOwnership"
                      label="Home Ownership"
                      required
                    >
                      <option value="own">Own</option>
                      <option value="rent">Rent</option>
                    </CFormSelect>
                  </CCol>
                  <CCol :md="6" class="mb-3">
                    <CFormInput
                      v-model.number="form.annualIncome"
                      label="Annual Household Income ($)"
                      type="number"
                      required
                      min="0"
                      placeholder="50000"
                    />
                  </CCol>
                  <CCol :md="6" class="mb-3">
                    <CFormInput
                      v-model.number="form.householdCount"
                      label="Number of People in Household"
                      type="number"
                      required
                      min="1"
                    />
                  </CCol>
                </CRow>

                <!-- Household Members (Optional) -->
                <div class="mb-4">
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <h5 class="mb-0">Household Members (Optional)</h5>
                    <CButton
                      color="secondary"
                      size="sm"
                      @click="addHouseholdMember"
                      type="button"
                    >
                      + Add Member
                    </CButton>
                  </div>

                  <div
                    v-for="(member, index) in form.householdMembers"
                    :key="index"
                    class="mb-3 p-3 border rounded"
                  >
                    <CRow>
                      <CCol :md="5">
                        <CFormInput
                          v-model="member.name"
                          label="Name"
                          placeholder="Full name"
                        />
                      </CCol>
                      <CCol :md="5">
                        <CFormInput
                          v-model="member.dateOfBirth"
                          label="Date of Birth"
                          type="date"
                        />
                      </CCol>
                      <CCol :md="2" class="d-flex align-items-end">
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          @click="removeHouseholdMember(index)"
                          type="button"
                          class="w-100"
                        >
                          Remove
                        </CButton>
                      </CCol>
                    </CRow>
                  </div>
                </div>

                <!-- Submit Button -->
                <div class="d-grid gap-2">
                  <CButton
                    type="submit"
                    color="primary"
                    size="lg"
                    :disabled="loading"
                  >
                    <CSpinner v-if="loading" component="span" size="sm" class="me-2" />
                    {{ loading ? 'Submitting...' : 'Submit Application' }}
                  </CButton>
                </div>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>

<style scoped>
.bg-light {
  background-color: #f8f9fa !important;
}
</style>
