import { createRouter, createWebHistory, RouteRecordRaw } from "vue-router";
import { AuthGuard } from "./AuthGuard";
import Login from '@/views/Login.vue';
import AppLayout from "@/views/layouts/AppLayout.vue";
import Home from "@/views/Home.vue";
import DefaultLayout from "@/views/layouts/DefaultLayout.vue";
import UserList from "@/views/auth/users/UserList.vue";
import NewUser from "@/views/auth/users/NewUser.vue";
import EditUser from "@/views/auth/users/EditUser.vue";
import RoleList from "@/views/auth/roles/RoleList.vue";
import NewRole from "@/views/auth/roles/NewRole.vue";
import EditRole from "@/views/auth/roles/EditRole.vue";
import { ApplicantForm, ApplicationResult } from '@/views/public';
import { ApplicationList, ApplicationDetail } from '@/views/applications';
import { OrganizationList, NewOrganization, EditOrganization } from '@/views/organizations';
import globalAxios from 'axios';

export const RouteNames = {
  Home: 'Home',
  Login: 'Login',
  ApplicantForm: 'ApplicantForm',
  ApplicationResult: 'ApplicationResult',
  Applications: {
    List: 'Applications',
    Detail: 'Application Detail',
  },
  Organizations: {
    List: 'Organizations',
    New: 'New Organization',
    Edit: 'Edit Organization',
  },
  Auth: {
    Users: 'Users',
    NewUser: 'New User',
    EditUser: 'Edit User',
    Roles: 'Roles',
    NewRole: 'New Role',
    EditRole: 'Edit Role',
  }
}

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: RouteNames.Login,
    component: Login,
  },
  {
    path: '/apply',
    name: RouteNames.ApplicantForm,
    component: ApplicantForm,
    meta: { public: true }
  },
  {
    path: '/apply/:id/result',
    name: RouteNames.ApplicationResult,
    component: ApplicationResult,
    meta: { public: true }
  },
  {
    path: '/',
    component: AppLayout,
    children: [
      { path: '', name: RouteNames.Home, component: Home },
      {
        path: 'applications',
        component: DefaultLayout,
        children: [
          { path: '', name: RouteNames.Applications.List, component: ApplicationList },
          { path: ':id', name: RouteNames.Applications.Detail, component: ApplicationDetail, props: (to) => to.params }
        ]
      },
      {
        path: 'organizations',
        component: DefaultLayout,
        children: [
          { path: '', name: RouteNames.Organizations.List, component: OrganizationList },
          { path: 'new', name: RouteNames.Organizations.New, component: NewOrganization },
          { path: ':id/edit', name: RouteNames.Organizations.Edit, component: EditOrganization, props: (to) => to.params }
        ]
      },
      {
        path: 'auth',
        name: 'Auth',
        redirect: '/auth/users',
        component: DefaultLayout,
        children: [
          {
            path: 'users',
            component: DefaultLayout,
            children: [
              { path: '', name: RouteNames.Auth.Users, component: UserList },
              { path: 'new', name: RouteNames.Auth.NewUser, component: NewUser },
              { path: ':userId/edit', name: RouteNames.Auth.EditUser, component: EditUser, props: (to) => to.params }
            ]
          },
          {
            path: 'roles',
            component: DefaultLayout,
            children: [
              { path: '', name: RouteNames.Auth.Roles, component: RoleList },
              { path: 'new', name: RouteNames.Auth.NewRole, component: NewRole },
              { path: ':roleId/edit', name: RouteNames.Auth.EditRole, component: EditRole, props: (to) => to.params }
            ]
          }
        ]
      },
    ]
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(AuthGuard);

export const axios = globalAxios.create();

axios.interceptors.response.use(response => response, (error) => {
  if (error.response.status === 401) {
    router.push({ name: RouteNames.Login });
  }
});


export default router