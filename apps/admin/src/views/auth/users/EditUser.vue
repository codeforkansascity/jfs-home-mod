<script setup lang="ts">
import { useConfirm } from '@/composables/useConfirm';
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import { CButton, CCol, CContainer, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CRow } from '@coreui/vue';
import { AuthApi, RoleDto } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { whenever } from '@vueuse/core';
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

interface EditUserProps {
  userId: string;
}
const { userId } = defineProps<EditUserProps>();

const router = useRouter();
const authApi = useApi(AuthApi);
const { send } = useToasts();
const { confirm } = useConfirm();

const user = reactive({
  username: '',
  password: '',
  roleId: undefined as (string | undefined),
  isSuperUser: false,
});
whenever(() => userId, async (_userId) => {
  try {
    const response = await authApi.getUser({ id: _userId });

    user.username = response.data.username;
    user.password = '';
    user.roleId = response.data.role?.id;
    user.isSuperUser = response.data.isSuperUser;
  }
  catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to load user' });
  }
}, { immediate: true });

const roles = ref<Array<RoleDto>>([]);
onMounted(async () => {
  try {
    let _roles = [] as Array<RoleDto>;
    let _total = 1;

    while (_roles.length < _total) {
      const response = await authApi.listRoles({ take: 100, skip: _roles.length });
      _roles = _roles.concat(response.data.results);
      _total = response.data.total;
    }

    roles.value = _roles;
  }
  catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to load roles.' });
  }
});

const handleSubmit = async () => {
  try {
    await authApi.updateUser({ 
      id: userId, 
      updateUserDto: {
        ...user,
        roleId: user.roleId || null // Select sets the roleId to an empty string if nothing is selected, but we want it set to null so it actually gets removed.
      }
    });

    send({ color: 'success', content: 'Successfully added user' });
    router.push({ name: RouteNames.Auth.Users });
  }
  catch (error) {
    console.error('Error adding user', error);
    send({ color: 'danger', content: 'Failed to save user. Please try again.' });
  }
}

const onDeleteUser = async () => {
  if (!(await confirm('Are you sure you want to delete this User?', 'Confirm Delete'))) {
    return;
  }

  try {
    await authApi.removeUser({ id: userId });

    send({ color: 'success', content: 'Successfully deleted user'});
    router.replace({ name: RouteNames.Auth.Users });
  }
  catch (error) {
    console.error(error);
    send({ color: 'danger', content: 'Failed to delete user. Please try again.' });
  }
}
</script>

<template>
  <div>
    <CContainer fluid>
      <CRow>
        <CCol>
          <h1 class="mb-4">Edit User</h1>
        </CCol>
        <CCol xs="auto">
          <CButton variant="outline" color="danger" @click="onDeleteUser">Delete User</CButton>
        </CCol>
      </CRow>
      <CRow>
        <CCol>
          <CForm @submit.prevent="handleSubmit">
            <div class="mb-3">
              <CFormLabel for="username">Username</CFormLabel>
              <CFormInput v-model="user.username" id="username" placeholder="Username" required />
            </div>
            <div class="mb-3">
              <CFormLabel for="role">Role</CFormLabel>
              <CFormSelect v-model="user.roleId" id="role">
                <option :value="null"></option>
                <option v-for="role of roles" :key="role.id" :value="role.id">{{ role.name }}</option>
              </CFormSelect>
            </div>
            <div class="mb-3">
              <CFormCheck v-model="user.isSuperUser" id="superUser" label="Super User" />
            </div>
            <div class="mb-3">
              <CFormLabel for="username">Password</CFormLabel>
              <CFormInput v-model="user.password" id="password" />
            </div>
            <CButton type="submit" color="primary" class="mt-3">Save User</CButton>
          </CForm>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>