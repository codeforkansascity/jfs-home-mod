<script setup lang="ts">
import { useToasts } from '@/composables/useToasts';
import { RouteNames } from '@/router';
import { CButton, CCol, CContainer, CForm, CFormCheck, CFormInput, CFormLabel, CFormSelect, CRow } from '@coreui/vue';
import { AuthApi, RoleDto } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const authApi = useApi(AuthApi);
const { send } = useToasts();

const user = reactive({
  username: '',
  password: '',
  roleId: undefined,
  isSuperUser: false,
});
const roles = ref<Array<RoleDto>>([]);

const handleSubmit = async () => {
  try {
    await authApi.createUser({ createUserDto: user });

    send({ color: 'success', content: 'Successfully added user' });
    router.push({ name: RouteNames.Auth.Users });
  }
  catch (error) {
    console.error('Error adding user', error);
    send({ color: 'danger', content: 'Failed to add user. Please try again.' });
  }
}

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
})
</script>

<template>
  <CContainer fluid>
    <CRow>
      <CCol>
        <h1 class="mb-4">Add New User</h1>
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
              <option>-</option>
              <option v-for="role of roles" :key="role.id" :value="role.id">{{ role.name }}</option>
            </CFormSelect>
          </div>
          <div class="mb-3">
            <CFormCheck v-model="user.isSuperUser" id="superUser" label="Super User" />
          </div>
          <div class="mb-3">
            <CFormLabel for="username">Password</CFormLabel>
            <CFormInput v-model="user.password" id="password" required />
          </div>
          <CButton type="submit" color="primary" class="mt-3">Add User</CButton>
        </CForm>
      </CCol>
    </CRow>
  </CContainer>
</template>