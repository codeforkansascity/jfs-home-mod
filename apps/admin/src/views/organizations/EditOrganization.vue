<script setup lang="ts">
import { useConfirm } from '@/composables/useConfirm';
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import {
  CContainer, CRow, CCol, CCard, CCardHeader, CCardBody,
  CButton, CForm, CFormInput, CFormTextarea, CFormCheck, CFormLabel
} from '@coreui/vue';
import { OrganizationsApi } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { whenever } from '@vueuse/core';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

interface EditOrganizationProps {
  id: string;
}
const { id } = defineProps<EditOrganizationProps>();

const router = useRouter();
const organizationsApi = useApi(OrganizationsApi);
const { send } = useToasts();
const { confirm } = useConfirm();

const form = reactive({
  name: '',
  description: '',
  email: '',
  phone: '',
  website: '',
  logoUrl: '',
  isActive: true,
  serviceTypes: [] as string[],
  maxIncome: undefined as number | undefined,
  serviceArea: ''
});

const serviceTypeInput = ref('');

whenever(() => id, async (_id) => {
  try {
    const response = await organizationsApi.getOrganization({ id: _id });
    const org = response.data;

    form.name = org.name;
    form.description = org.description;
    form.email = org.email;
    form.phone = org.phone;
    form.website = org.website || '';
    form.logoUrl = org.logoUrl || '';
    form.isActive = org.isActive;
    form.serviceTypes = org.serviceTypes || [];
    form.maxIncome = org.maxIncome;
    form.serviceArea = org.serviceArea || '';
  } catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to load organization' });
  }
}, { immediate: true });

const addServiceType = () => {
  if (serviceTypeInput.value.trim()) {
    form.serviceTypes.push(serviceTypeInput.value.trim());
    serviceTypeInput.value = '';
  }
};

const removeServiceType = (index: number) => {
  form.serviceTypes.splice(index, 1);
};

const handleSubmit = async () => {
  try {
    await organizationsApi.updateOrganization({
      id,
      updateOrganizationDto: {
        ...form,
        serviceTypes: form.serviceTypes.length > 0 ? form.serviceTypes : undefined
      }
    });

    send({ color: 'success', content: 'Successfully updated organization' });
    router.push({ name: RouteNames.Organizations.List });
  } catch (error) {
    console.error('Error updating organization', error);
    send({ color: 'danger', content: 'Failed to update organization. Please try again.' });
  }
};

const onDelete = async () => {
  if (!(await confirm('Are you sure you want to delete this organization?', 'Confirm Delete'))) {
    return;
  }

  try {
    await organizationsApi.removeOrganization({ id });
    send({ color: 'success', content: 'Successfully deleted organization'});
    router.replace({ name: RouteNames.Organizations.List });
  } catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to delete organization. Please try again.' });
  }
};
</script>

<template>
  <CContainer fluid class="px-4">
    <CRow class="mt-4 mb-3">
      <CCol>
        <h4 class="mb-0">Edit Organization</h4>
      </CCol>
    </CRow>

    <CRow>
      <CCol :lg="8">
        <CCard>
          <CCardHeader>
            <h5 class="mb-0">Organization Details</h5>
          </CCardHeader>
          <CCardBody>
            <CForm @submit.prevent="handleSubmit">
              <CFormInput
                v-model="form.name"
                label="Organization Name"
                required
                class="mb-3"
              />

              <CFormTextarea
                v-model="form.description"
                label="Description"
                required
                rows="4"
                class="mb-3"
              />

              <CFormInput
                v-model="form.email"
                label="Email"
                type="email"
                required
                class="mb-3"
              />

              <CFormInput
                v-model="form.phone"
                label="Phone"
                type="tel"
                required
                class="mb-3"
              />

              <CFormInput
                v-model="form.website"
                label="Website (Optional)"
                type="url"
                class="mb-3"
              />

              <CFormInput
                v-model="form.logoUrl"
                label="Logo URL (Optional)"
                type="url"
                class="mb-3"
              />

              <CFormInput
                v-model="form.serviceArea"
                label="Service Area (Optional)"
                class="mb-3"
              />

              <CFormInput
                v-model.number="form.maxIncome"
                label="Maximum Income (Optional)"
                type="number"
                class="mb-3"
                text="Leave blank for no income restriction"
              />

              <div class="mb-3">
                <CFormLabel>Service Types (Optional)</CFormLabel>
                <div class="d-flex gap-2 mb-2">
                  <CFormInput
                    v-model="serviceTypeInput"
                    placeholder="e.g., accessibility, plumbing, electrical"
                    @keyup.enter.prevent="addServiceType"
                  />
                  <CButton color="secondary" @click="addServiceType" type="button">
                    Add
                  </CButton>
                </div>
                <div class="d-flex flex-wrap gap-2">
                  <span
                    v-for="(type, index) in form.serviceTypes"
                    :key="index"
                    class="badge bg-primary d-inline-flex align-items-center gap-1"
                  >
                    {{ type }}
                    <button
                      type="button"
                      class="btn-close btn-close-white"
                      style="font-size: 0.6rem;"
                      @click="removeServiceType(index)"
                    ></button>
                  </span>
                </div>
              </div>

              <CFormCheck
                v-model="form.isActive"
                label="Active"
                class="mb-4"
              />

              <div class="d-flex gap-2">
                <CButton type="submit" color="primary">
                  Save Changes
                </CButton>
                <CButton
                  color="secondary"
                  variant="outline"
                  @click="router.push({ name: RouteNames.Organizations.List })"
                  type="button"
                >
                  Cancel
                </CButton>
                <CButton
                  color="danger"
                  variant="outline"
                  @click="onDelete"
                  type="button"
                  class="ms-auto"
                >
                  Delete Organization
                </CButton>
              </div>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  </CContainer>
</template>
