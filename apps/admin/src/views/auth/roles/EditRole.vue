<script setup lang="ts">
import { useConfirm } from '@/composables/useConfirm';
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import { CButton, CCol, CContainer, CForm, CFormCheck, CFormInput, CFormLabel, CRow } from '@coreui/vue';
import { AuthApi, RoleDto } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

interface EditRoleProps {
  roleId: string;
}
const { roleId } = defineProps<EditRoleProps>();

const router = useRouter();
const authApi = useApi(AuthApi);
const { send } = useToasts();
const { confirm } = useConfirm();
 
const role = ref<RoleDto>();
const dto = reactive({
  name: '',
  permissions: [] as Array<string>
});

watch(() => roleId, async (_roleId) => {
  try {
    const response = await authApi.getRole({ id: _roleId });

    role.value = response.data;
    dto.name = role.value.name;
    dto.permissions = [...role.value.permissions];
  }
  catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to load role' });
  }
}, { immediate: true });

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
    await authApi.updateRole({ id: roleId, updateRoleDto: dto });

    send({ color: 'success', content: 'Successfully added role.' });
    router.push({ name: RouteNames.Auth.Roles });
  }
  catch(error) {
    send({ color: 'danger', content: 'Failed to create role. Please try again.' });
    console.error('Error adding fazr:', error);
  }
}

const onDeleteRole = async () => {
  if (!(await confirm('Are you sure you want to delete this Role?', 'Confirm Delete'))) {
    return;
  }

  try {
    await authApi.removeRole({ id: roleId });

    send({ color: 'success', content: 'Successfully deleted role'});
    router.replace({ name: RouteNames.Auth.Roles });
  }
  catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to delete role. Please try again.' });
  }
}
</script>

<template>
  <div>
    <CContainer fluid>
      <CRow>
        <CCol>
          <h1 class="mb-4">Edit Role</h1>
        </CCol>
        <CCol xs="auto">
          <CButton variant="outline" color="danger" @click="onDeleteRole">Delete Role</CButton>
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
            <CButton type="submit" color="primary" class="mt-3">Save Role</CButton>
          </CForm>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>