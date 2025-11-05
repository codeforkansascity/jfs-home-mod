<script setup lang="ts">
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import { CButton, CCol, CContainer, CForm, CFormCheck, CFormInput, CFormLabel, CRow } from '@coreui/vue';
import { AuthApi, CreateRoleDto } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const authApi = useApi(AuthApi);
const { send } = useToasts();

const dto = reactive<CreateRoleDto>({
  name: '',
  permissions: []
});

const permissions = ref<Array<string>>([]);
const hasPermission = (permission: string) => dto.permissions.includes(permission);
const togglePermission = (permission: string, value = hasPermission(permission)) => 
  value 
    ? dto.permissions.push(permission) 
    : dto.permissions.splice(dto.permissions.indexOf(permission), 1);

onMounted(async () => {
  try {
    const response = await authApi.listPermissions();
    permissions.value = response.data;
  }
  catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to load permissions' });
  }
});

const handleSubmit = async () => {
  try {
    await authApi.createRole({ createRoleDto: dto });

    send({ color: 'success', content: 'Successfully added role.' });
    router.push({ name: RouteNames.Auth.Roles });
  }
  catch(error) {
    send({ color: 'danger', content: 'Failed to create role. Please try again.' });
    console.error('Error adding fazr:', error);
  }
}
</script>

<template>
  <div>
    <CContainer fluid>
      <CRow>
        <CCol>
          <h1 class="mb-4">Add New Role</h1>
        </CCol>
      </CRow>
      <CRow>
        <CCol>
          <CForm @submit.prevent="handleSubmit">
            <div class="mb-3">
              <CFormLabel for="name">Name</CFormLabel>
              <CFormInput v-model="dto.name" id="name" placeholder="Role Name" required />
            </div>
            <div class="mb-3">
              <CFormLabel>Permissions</CFormLabel>
              <CFormCheck 
                v-for="perm of permissions"
                :key="perm"
                :label="perm"
                :model-value="dto.permissions.includes(perm)" 
                @update:model-value="$event => togglePermission(perm, $event)"
              />
            </div>
            <CButton type="submit" color="primary" class="mt-3">Add Role</CButton>
          </CForm>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>