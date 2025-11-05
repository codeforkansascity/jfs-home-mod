<script lang="ts" setup>
import { useAccessToken } from '@/composables/useAccessToken';
import { RouteNames } from '@/router';
import { CAlert, CButton, CCard, CCardBody, CCol, CContainer, CForm, CFormFloating, CFormInput, CRow, CSpinner } from '@coreui/vue';
import { AuthApi } from '@dimensional-innovations/admin-template-client';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const authApi = useApi(AuthApi);
const accessToken = useAccessToken();

const username = ref('');
const password = ref('');
const loading = ref(false);
const loginError = ref(false);

const router = useRouter();

const loginWithPassword = async () => {
  loading.value = true
  loginError.value = false;
  
  try {
    const response = await authApi.loginWithPassword({ loginWithPasswordDto: { username: username.value, password: password.value }});
    accessToken.value = response.data.accessToken;

    router.push({ name: RouteNames.Home });
  } catch (error) {
    console.error('Login failed:', error)
    loginError.value = true;
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-vh-100 d-flex flex-row align-items-center">
    <CContainer>
      <CRow class="justify-content-center">
        <CCol md="6" lg="4">
          <CCard>
            <CCardBody class="p-4">
              <h1 class="text-center mb-4">Login</h1>
              <CForm @submit.prevent="loginWithPassword">
                <CAlert v-if="loginError" color="danger">
                  Invalid username or password
                </CAlert>
                <CFormFloating class="mb-3">
                  <CFormInput
                    id="email"
                    placeholder="name@example.com"
                    v-model="username"
                    required
                  />
                  <label for="email">Username</label>
                </CFormFloating>

                <CFormFloating class="mb-4">
                  <CFormInput
                    type="password"
                    id="password"
                    placeholder="Password"
                    v-model="password"
                    required
                  />
                  <label for="password">Password</label>
                </CFormFloating>

                <CButton
                  type="submit"
                  color="primary"
                  class="w-100"
                  :disabled="loading"
                >
                  <span v-if="loading">
                    <CSpinner component="span" size="sm" class="me-2" />
                    Logging in...
                  </span>
                  <span v-else>Login</span>
                </CButton>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>

<style scoped>
.login__google-sign-in {
  background-color: #4c8bf5;
}
</style>