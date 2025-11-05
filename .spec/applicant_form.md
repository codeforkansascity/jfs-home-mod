# Home Modification Coalition of KC Application - Development Plan

## Project Context

This development plan outlines the implementation of a complete application collection system for the Home Modification Coalition of KC. The system will collect applicant information through a public-facing form and route applications to appropriate partner organizations based on criteria.

### Current State (v2 branch)

The application is a **monorepo** with:
- **Backend**: NestJS with TypeORM, PostgreSQL, JWT authentication (apps/server)
- **Frontend**: Vue 3 + CoreUI admin interface (apps/admin)
- **Client Package**: Auto-generated TypeScript API client from OpenAPI/Swagger (packages/client)
- **Monorepo**: Yarn workspaces with multiple apps and packages
- **Existing Modules**: AuthModule (users, roles, permissions), StorageModule (media handling)
- **Database**: PostgreSQL via docker-compose with TypeORM migrations

**What needs to be added:**
- Public-facing applicant form views in the admin app
- Backend modules for applications and organizations
- Organization matching logic
- Email notifications (optional for later phases)

### Target Form Fields (from original requirements)

The form should collect:
- **Contact Information**: First name, last name, phone, email
- **Repair Description**: Textarea for needed repairs/modifications
- **Household Information**:
  - Home ownership (rent/own)
  - Annual income
  - Household count
  - Household members (name, DOB)
- **Address**: Street, line 2, city, state, zip

### Partner Organizations

Initial organizations to support:
- Habitat for Humanity
- HopeBuilders
- Jewish Family Services of KC

## Development Goals

1. **Add Public Views**: Create ApplicantForm and ApplicationResult public views in admin app
2. **Backend Infrastructure**: Create applications and organizations modules in server
3. **Organization Matching**: Logic to route applications to appropriate organizations
4. **Admin Interface**: Allow staff to view and manage applications
5. **Data Export**: Allow admins to export application data
6. **Email Notifications**: (Optional/Future) Notify organizations of new applications

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                Admin App (Vue 3 + CoreUI)                       │
│  ┌──────────────────────────────────────────────────────┐      │
│  │            Public Views (No Auth)                    │      │
│  │  ┌──────────────────┐      ┌──────────────────┐     │      │
│  │  │ ApplicantForm.vue│─────>│ApplicationResult │     │      │
│  │  │  (route: /apply) │Submit│  (route: /apply/ │     │      │
│  │  │                  │      │    :id/results)  │     │      │
│  │  └──────────────────┘      └──────────────────┘     │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │         Admin Views (Protected by JWT)               │      │
│  │  - ApplicationList.vue (view all applications)       │      │
│  │  - ApplicationDetail.vue (view single application)   │      │
│  │  - OrganizationList.vue (manage organizations)       │      │
│  │  - EditOrganization.vue (edit org details)           │      │
│  └──────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────┘
                               │
                    API Client (auto-generated)
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Server (NestJS)                              │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  ApplicationsModule                                  │      │
│  │  - Application entity (with household members)       │      │
│  │  - ApplicationController (CRUD + matching)           │      │
│  │  - ApplicationService (business logic)               │      │
│  │  - Organization entity (matching criteria)           │      │
│  │  - OrganizationController (CRUD)                     │      │
│  │  - OrganizationService (business logic)              │      │
│  │  - MatchingService (organization matching logic)     │      │
│  └──────────────────────────────────────────────────────┘      │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  Existing Modules                                    │      │
│  │  - AuthModule (JWT, users, roles, permissions)       │      │
│  │  - StorageModule (file uploads, media)               │      │
│  │  - DatabaseModule (TypeORM config)                   │      │
│  └──────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Database (PostgreSQL)                        │
│  New Tables:                                                     │
│  - applications (all form data + status)                        │
│  - household_members (linked to applications)                   │
│  - organizations (partner organizations + matching criteria)    │
│  - application_organizations (junction table for matches)       │
│                                                                  │
│  Existing Tables:                                                │
│  - users, user_sessions, roles, permissions (auth system)       │
│  - media (file storage tracking)                                │
└─────────────────────────────────────────────────────────────────┘
```

## Phase 1: Backend - Server Modules

**Status:** Backend infrastructure already exists. This phase focuses on adding new modules.

### 1.1 ~~Setup NestJS Backend~~ (COMPLETE)

**Already exists:**
- ✅ `apps/server` directory with NestJS
- ✅ TypeORM configured with PostgreSQL
- ✅ Entity patterns established (UUID, timestamps)
- ✅ Environment variables configured (DATABASE_URL, JWT_SECRET)
- ✅ Docker Compose for PostgreSQL database
- ✅ DatabaseModule with forFeature() pattern for lazy-loading entities
- ✅ AuthModule with JWT, users, roles, permissions
- ✅ StorageModule for file uploads

**Existing patterns to follow:**
- All entities use `@PrimaryGeneratedColumn('uuid')`, `@CreateDateColumn()`, `@UpdateDateColumn()`
- Modules use `DatabaseModule.forFeature(Entity1, Entity2, ...)` for entity registration
- Controllers use `@Authorize()` decorator for JWT + permission checks
- Services follow pattern: list(), get(), create(), update(), remove(), toDto()
- DTOs use `@ApiProperty()` for Swagger/OpenAPI documentation

### 1.2 Create Application Entity & Module

**File structure to create:**
```
apps/server/src/applications/
├── application.entity.ts
├── household-member.entity.ts
├── application.dto.ts
├── application.service.ts
├── application.controller.ts
├── matching.service.ts
├── applications.module.ts
└── index.ts
```

**Entity Structure:**
```typescript
// apps/server/src/applications/application.entity.ts
import { Entity, Column, OneToMany, ManyToMany, JoinTable, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { HouseholdMember } from './household-member.entity';
import { Organization } from '../organizations/organization.entity';

@Entity()
export class Application {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;

  // Contact Information
  @Column()
  public firstName: string;

  @Column()
  public lastName: string;

  @Column()
  public phone: string;

  @Column()
  public email: string;

  // Repair Description
  @Column('text')
  public repairDescription: string;

  // Household Information
  @Column()
  public homeOwnership: 'rent' | 'own';

  @Column('decimal', { precision: 10, scale: 2 })
  public annualIncome: number;

  @Column('int')
  public householdCount: number;

  @OneToMany(() => HouseholdMember, member => member.application, { cascade: true })
  public householdMembers: HouseholdMember[];

  // Address
  @Column()
  public street: string;

  @Column({ nullable: true })
  public addressLine2: string;

  @Column()
  public city: string;

  @Column()
  public state: string;

  @Column()
  public zip: string;

  // Application Status
  @Column({
    type: 'enum',
    enum: ['submitted', 'under_review', 'matched', 'contacted', 'completed'],
    default: 'submitted'
  })
  public status: string;

  // Organization Matches
  @ManyToMany(() => Organization, organization => organization.applications)
  @JoinTable({ name: 'application_organizations' })
  public organizations: Organization[];

  // Tracking
  @Column({ type: 'timestamp', nullable: true })
  public submittedAt: Date;

  @Column({ nullable: true })
  public submittedIp: string;
}

// apps/server/src/applications/household-member.entity.ts
import { Entity, Column, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Application } from './application.entity';

@Entity()
export class HouseholdMember {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;

  @Column()
  public name: string;

  @Column({ type: 'date' })
  public dateOfBirth: Date;

  @ManyToOne(() => Application, application => application.householdMembers, { onDelete: 'CASCADE' })
  public application: Application;

  @Column()
  public applicationId: string;
}
```

**Tasks:**
- [ ] Create `Application` entity following existing pattern (UUID, timestamps)
- [ ] Create `HouseholdMember` entity with cascade delete
- [ ] Create `application.dto.ts` with ApiProperty decorators
- [ ] Create `ApplicationService` with list/get/create/update/remove methods
- [ ] Create `ApplicationController` with CRUD endpoints
- [ ] Create `MatchingService` for organization matching logic
- [ ] Create `ApplicationsModule` using `DatabaseModule.forFeature(Application, HouseholdMember)`
- [ ] Register module in `app/app.module.ts`
- [ ] Generate TypeORM migration: `yarn migration:generate apps/server/src/migrations/AddApplications`
- [ ] Run migration: `yarn migration:up`
- [ ] Add permissions: `applications.read`, `applications.write`

**Public Endpoints (no auth):**
```
POST   /api/applications          - Submit new application (creates + runs matching)
GET    /api/applications/:id      - Get application with matched orgs (public view)
```

**Protected Endpoints (admin only):**
```
GET    /api/applications          - List all applications (with pagination/filtering)
PATCH  /api/applications/:id      - Update application (status, notes, etc.)
DELETE /api/applications/:id      - Delete application
GET    /api/applications/export   - Export applications to CSV
```

**Controller pattern:**
```typescript
// apps/server/src/applications/application.controller.ts
import { Body, Controller, Delete, Get, Param, Post, Patch, Query } from '@nestjs/common';
import { ApiTags, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Authorize } from '../auth';
import { ApplicationService } from './application.service';
import { CreateApplicationDto, ApplicationDto, ApplicationListDto } from './application.dto';

@Controller('applications')
@ApiTags('Applications')
export class ApplicationController {
  constructor(private readonly applicationService: ApplicationService) {}

  @Post()
  @ApiResponse({ status: 201, type: ApplicationDto })
  async create(@Body() dto: CreateApplicationDto): Promise<ApplicationDto> {
    return await this.applicationService.create(dto);
  }

  @Get(':id')
  @ApiResponse({ status: 200, type: ApplicationDto })
  async get(@Param('id') id: string): Promise<ApplicationDto> {
    return await this.applicationService.get(id);
  }

  @Get()
  @Authorize('applications.read')
  @ApiBearerAuth()
  @ApiResponse({ status: 200, type: ApplicationListDto })
  async list(@Query() query): Promise<ApplicationListDto> {
    return await this.applicationService.list(query);
  }

  @Patch(':id')
  @Authorize('applications.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 200, type: ApplicationDto })
  async update(@Param('id') id: string, @Body() dto: UpdateApplicationDto): Promise<ApplicationDto> {
    return await this.applicationService.update(id, dto);
  }

  @Delete(':id')
  @Authorize('applications.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 200 })
  async remove(@Param('id') id: string): Promise<void> {
    await this.applicationService.remove(id);
  }
}
```

### 1.3 Create Organization Entity & Module

**File structure to create:**
```
apps/server/src/applications/
├── organization.entity.ts
├── organization.dto.ts
├── organization.service.ts
├── organization.controller.ts
```

**Entity Structure:**
```typescript
// apps/server/src/organizations/organization.entity.ts
import { Entity, Column, ManyToMany, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Application } from '../applications/application.entity';

@Entity()
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;

  @Column()
  public name: string;

  @Column('text')
  public description: string;

  @Column({ nullable: true })
  public logoUrl: string;

  @Column()
  public email: string;

  @Column()
  public phone: string;

  @Column({ nullable: true })
  public website: string;

  // Matching Criteria
  @Column({ default: true })
  public active: boolean;

  @Column('simple-array', { nullable: true })
  public serviceTypes: string[];

  @Column({ type: 'int', nullable: true })
  public maxIncome: number;

  @Column({ nullable: true })
  public serviceArea: string;

  @ManyToMany(() => Application, application => application.organizations)
  public applications: Application[];
}
```

**Tasks:**
- [ ] Create `Organization` entity following existing pattern
- [ ] Create `organization.dto.ts` with ApiProperty decorators
- [ ] Create `OrganizationService` with standard CRUD methods
- [ ] Create `OrganizationController` with endpoints
- [ ] Create `OrganizationsModule` using `DatabaseModule.forFeature(Organization)`
- [ ] Register module in `app/app.module.ts`
- [ ] Generate migration: `yarn migration:generate apps/server/src/migrations/AddOrganizations`
- [ ] Run migration: `yarn migration:up`
- [ ] Create seed script for initial organizations (Habitat, HopeBuilders, JFS)
- [ ] Add permissions: `organizations.read`, `organizations.write`

**Public Endpoints (no auth):**
None

**Protected Endpoints (admin only):**
```
GET    /api/organizations         - List all (with inactive)
GET    /api/organizations/:id     - Get details
POST   /api/organizations         - Create
PATCH  /api/organizations/:id     - Update
DELETE /api/organizations/:id     - Delete
```

## Phase 2: Application Matching Logic

### 2.1 Create Matching Service

**Matching Criteria:**
Based on the current organizations, implement logic to match applications to organizations:

- **Income-based**: Match to organizations that serve the applicant's income level
- **Service Type**: Parse repair description for keywords
- **Geographic**: Match based on address (if organizations have service areas)
- **Home Ownership**: Some organizations only serve homeowners

**Tasks:**
- [ ] Create `MatchingService` in applications module
- [ ] Implement keyword extraction from repair description
- [ ] Implement organization scoring/ranking algorithm
- [ ] Add matching logic to application submission flow
- [ ] Create endpoint to re-run matching for an application

**Service Methods:**
```typescript
// apps/server/src/applications/services/matching.service.ts
export class MatchingService {
  // Match application to appropriate organizations
  async matchApplication(application: Application): Promise<Organization[]>;

  // Extract service types from repair description
  extractServiceTypes(description: string): string[];

  // Score organization for application
  scoreOrganization(application: Application, organization: Organization): number;
}
```

### 2.2 Update Application Submission Flow

**Tasks:**
- [ ] Modify `ApplicationsController.create()` to run matching after submission
- [ ] Store matched organizations in `application_organizations` junction table
- [ ] Return matched organizations in API response
- [ ] Update frontend to receive and display matched organizations

## Phase 3: Frontend - Admin App Public Views

**Status:** Client package and admin app infrastructure already exist.

### 3.1 ~~Create API Client Package~~ (COMPLETE)

**Already exists:**
- ✅ `packages/client` directory with auto-generated TypeScript API client
- ✅ OpenAPI/Swagger documentation configured in server
- ✅ Client generation workflow: `yarn start:server && yarn client:generate`
- ✅ Vue composables: `useApi()` available from `@dimensional-innovations/admin-template-client/dist/vue`
- ✅ API plugin configured in admin app (`apps/admin/src/main.ts`)

**What you need to do:**
- [ ] After creating server endpoints, rebuild: `yarn start:server`
- [ ] Regenerate client: `yarn client:generate`
- [ ] Import generated API classes: `ApplicationApi`

### 3.2 Create ApplicantForm.vue (Public View)

**File to create:** `apps/admin/src/views/public/ApplicantForm.vue`

**Tasks:**
- [ ] Create new public view with CoreUI form components
- [ ] Use reactive form data matching Application entity structure
- [ ] Add form validation (required fields, email format, phone format)
- [ ] Use `useApi(ApplicationApi)` to submit form
- [ ] Use `useToasts()` for success/error messages
- [ ] Add loading state with `CSpinner` during submission
- [ ] Navigate to ApplicationResult on success

**Implementation pattern:**
```typescript
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { ApplicationApi } from '@dimensional-innovations/admin-template-client';
import { useToasts } from '@/composables/useToasts';

const router = useRouter();
const applicationApi = useApi(ApplicationApi);
const { send } = useToasts();
const loading = ref(false);

const form = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  repairDescription: '',
  homeOwnership: 'own',
  annualIncome: 0,
  householdCount: 1,
  householdMembers: [],
  street: '',
  addressLine2: '',
  city: '',
  state: '',
  zip: '',
});

async function submitForm() {
  loading.value = true;
  try {
    const result = await applicationApi.createApplication({ createApplicationDto: form });
    send({ color: 'success', content: 'Application submitted successfully!' });
    router.push({ name: 'ApplicationResult', params: { id: result.id } });
  } catch (err) {
    send({ color: 'danger', content: 'Failed to submit application. Please try again.' });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <CContainer class="py-5">
    <CRow class="justify-content-center">
      <CCol :md="8">
        <CCard>
          <CCardHeader><h2>Home Modification Application</h2></CCardHeader>
          <CCardBody>
            <CForm @submit.prevent="submitForm">
              <!-- Contact Information -->
              <h5>Contact Information</h5>
              <CFormInput v-model="form.firstName" label="First Name" required />
              <CFormInput v-model="form.lastName" label="Last Name" required />
              <CFormInput v-model="form.phone" label="Phone" type="tel" required />
              <CFormInput v-model="form.email" label="Email" type="email" required />

              <!-- Repair Description -->
              <h5 class="mt-4">Repair Details</h5>
              <CFormTextarea v-model="form.repairDescription" label="Description of Repairs Needed" rows="4" required />

              <!-- Household Info -->
              <h5 class="mt-4">Household Information</h5>
              <CFormSelect v-model="form.homeOwnership" label="Home Ownership">
                <option value="own">Own</option>
                <option value="rent">Rent</option>
              </CFormSelect>
              <CFormInput v-model.number="form.annualIncome" label="Annual Household Income" type="number" required />
              <CFormInput v-model.number="form.householdCount" label="Number of People in Household" type="number" required />

              <!-- Address -->
              <h5 class="mt-4">Address</h5>
              <CFormInput v-model="form.street" label="Street Address" required />
              <CFormInput v-model="form.addressLine2" label="Address Line 2" />
              <CFormInput v-model="form.city" label="City" required />
              <CFormInput v-model="form.state" label="State" required />
              <CFormInput v-model="form.zip" label="ZIP Code" required />

              <CButton type="submit" color="primary" :disabled="loading" class="mt-4">
                <CSpinner v-if="loading" size="sm" /> Submit Application
              </CButton>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  </CContainer>
</template>
```

### 3.3 Create ApplicationResult.vue (Public View)

**File to create:** `apps/admin/src/views/public/ApplicationResult.vue`

**Tasks:**
- [ ] Create result page that fetches application by ID
- [ ] Use `useApi(ApplicationApi)` to fetch application data
- [ ] Display matched organizations with contact information
- [ ] Show application confirmation message
- [ ] Add print functionality (window.print())
- [ ] Style with CoreUI components

**Implementation pattern:**
```typescript
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { ApplicationApi } from '@dimensional-innovations/admin-template-client';

const route = useRoute();
const applicationApi = useApi(ApplicationApi);
const application = ref(null);
const loading = ref(true);

onMounted(async () => {
  try {
    application.value = await applicationApi.getApplication(route.params.id as string);
  } finally {
    loading.value = false;
  }
});

function printPage() {
  window.print();
}
</script>

<template>
  <CContainer class="py-5">
    <CRow class="justify-content-center">
      <CCol :md="10">
        <CCard v-if="!loading && application">
          <CCardHeader>
            <h2>Application Submitted Successfully!</h2>
          </CCardHeader>
          <CCardBody>
            <p>Thank you for submitting your application. Based on your needs, we've matched you with the following organizations:</p>

            <div v-for="org in application.organizations" :key="org.id" class="mt-4">
              <CCard>
                <CCardBody>
                  <h4>{{ org.name }}</h4>
                  <p>{{ org.description }}</p>
                  <p><strong>Phone:</strong> {{ org.phone }}</p>
                  <p><strong>Email:</strong> {{ org.email }}</p>
                  <p v-if="org.website"><strong>Website:</strong> <a :href="org.website" target="_blank">{{ org.website }}</a></p>
                </CCardBody>
              </CCard>
            </div>

            <CButton color="primary" @click="printPage" class="mt-4">Print This Page</CButton>
          </CCardBody>
        </CCard>
        <CSpinner v-else />
      </CCol>
    </CRow>
  </CContainer>
</template>
```

### 3.4 Add Public Routes to Router

**File to update:** `apps/admin/src/router/index.ts`

**Tasks:**
- [ ] Import new public views
- [ ] Add routes for `/apply` and `/apply/:id/results`
- [ ] Update `AuthGuard.ts` to whitelist public routes
- [ ] Add route names to `RouteNames` enum/object

**Router updates:**
```typescript
// apps/admin/src/router/index.ts
import ApplicantForm from '@/views/public/ApplicantForm.vue';
import ApplicationResult from '@/views/public/ApplicationResult.vue';

const routes = [
  // ... existing routes
  {
    path: '/apply',
    component: ApplicationLayout,
    metadata: { public: true }
    children: [
      { path: '', name: 'ApplicantForm', component: ApplicantForm },
      { path: ':id/results', name: 'ApplicationResult', component: ApplicationResult }
    ]
  },
];
```

**AuthGuard updates:**
```typescript
// apps/admin/src/router/AuthGuard.ts
export const AuthGuard: NavigationGuard = (to) => {
  // Allow access to public routes
  if (to.name === RouteNames.Login || to.metadata?.public) {
    return true;
  }

  // ... existing auth logic
};
```

## Phase 4: Admin Interface

**Status:** Auth infrastructure already exists. Focus on application management views.

### 4.1 ~~Authentication & Authorization~~ (COMPLETE)

**Already exists:**
- ✅ `AuthModule` with JWT authentication
- ✅ `User` entity with roles and permissions
- ✅ Login/logout endpoints
- ✅ `JwtAuthGuard` and `PermissionGuard` for route protection
- ✅ `@Authorize()` decorator for controllers
- ✅ JWT token management in admin app (`useAccessToken`)
- ✅ Login page exists
- ✅ Route guards via `AuthGuard.ts`

**What you need to do:**
- [ ] Add new permissions to existing permission system:
  - `applications.read` - View applications
  - `applications.write` - Create/update/delete applications
  - `organizations.read` - View organizations
  - `organizations.write` - Create/update/delete organizations
- [ ] Assign permissions to admin role

### 4.2 Application Management Views

**Files to create:**
```
apps/admin/src/views/applications/
├── ApplicationList.vue
├── ApplicationDetail.vue
└── index.ts
```

**Tasks:**
- [ ] Create `ApplicationList.vue` - List all applications with filtering/sorting
- [ ] Create `ApplicationDetail.vue` - View full application details with edit capability
- [ ] Add routes to router for `/applications` and `/applications/:id`
- [ ] Add "Applications" link to sidebar navigation (`AppSidebar.vue`)
- [ ] Add export functionality (CSV download)

**ApplicationList.vue Features:**
- Paginated table using CoreUI `CTable` component
- Columns: Name, Email, Status, Submitted Date, Matched Orgs
- Filter by status using query parameters
- Search by name/email
- Click row to navigate to detail view
- Export button for CSV download
- Follow pattern from `apps/admin/src/views/auth/users/UserList.vue`

**ApplicationDetail.vue Features:**
- Display all application data in read-only cards
- Show household members in table
- Show matched organizations
- Status update dropdown (submitted, under_review, matched, contacted, completed)
- Save button to update status
- Follow pattern from `apps/admin/src/views/auth/users/EditUser.vue`

**Example ApplicationList.vue structure:**
```typescript
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useApi } from '@dimensional-innovations/admin-template-client/dist/vue';
import { ApplicationApi } from '@dimensional-innovations/admin-template-client';

const router = useRouter();
const applicationApi = useApi(ApplicationApi);
const applications = ref({ results: [], total: 0 });
const loading = ref(true);

onMounted(async () => {
  applications.value = await applicationApi.listApplications({ skip: 0, take: 50 });
  loading.value = false;
});

function viewApplication(id: string) {
  router.push({ name: 'ApplicationDetail', params: { id } });
}
</script>

<template>
  <CContainer fluid>
    <CRow>
      <CCol>
        <CCard>
          <CCardHeader><h3>Applications</h3></CCardHeader>
          <CCardBody>
            <CTable hover v-if="!loading">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Name</CTableHeaderCell>
                  <CTableHeaderCell>Email</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell>Submitted</CTableHeaderCell>
                  <CTableHeaderCell>Organizations</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                <CTableRow
                  v-for="app in applications.results"
                  :key="app.id"
                  @click="viewApplication(app.id)"
                  style="cursor: pointer"
                >
                  <CTableDataCell>{{ app.firstName }} {{ app.lastName }}</CTableDataCell>
                  <CTableDataCell>{{ app.email }}</CTableDataCell>
                  <CTableDataCell>{{ app.status }}</CTableDataCell>
                  <CTableDataCell>{{ new Date(app.submittedAt).toLocaleDateString() }}</CTableDataCell>
                  <CTableDataCell>{{ app.organizations?.length || 0 }}</CTableDataCell>
                </CTableRow>
              </CTableBody>
            </CTable>
            <CSpinner v-else />
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  </CContainer>
</template>
```

### 4.3 Organization Management Views

**Files to create:**
```
apps/admin/src/views/organizations/
├── OrganizationList.vue
├── NewOrganization.vue
├── EditOrganization.vue
└── index.ts
```

**Tasks:**
- [ ] Create `OrganizationList.vue` - List all organizations
- [ ] Create `NewOrganization.vue` - Create new organization form
- [ ] Create `EditOrganization.vue` - Edit organization details and matching criteria
- [ ] Add routes to router for `/organizations`, `/organizations/new`, `/organizations/:id`
- [ ] Add "Organizations" link to sidebar navigation
- [ ] Support logo upload using existing `MediaInput` component

**OrganizationList.vue Features:**
- Table showing all organizations
- Active/inactive status indicator
- New Organization button
- Click row to edit
- Follow existing CRUD list patterns

**EditOrganization.vue Features:**
- Form with all organization fields (name, description, contact info)
- Matching criteria configuration (serviceTypes, maxIncome, serviceArea)
- Logo upload using `MediaInput` component
- Active/inactive toggle
- Save/Cancel buttons
- Follow pattern from `apps/admin/src/views/auth/users/EditUser.vue`

## Data Model Summary

### Core Entities

**applications**
- id, firstName, lastName, phone, email
- repairDescription
- homeOwnership, annualIncome, householdCount
- street, addressLine2, city, state, zip
- status, submittedAt, submittedIp
- createdAt, updatedAt

**household_members**
- id, name, dateOfBirth
- applicationId (FK)
- createdAt, updatedAt

**organizations**
- id, name, description, logoUrl
- email, phone, website
- active, serviceTypes, maxIncome, serviceArea
- createdAt, updatedAt

**application_organizations** (junction table)
- applicationId (FK)
- organizationId (FK)
- matchScore (optional)
- createdAt

**users** (for admin access)
- id, email, passwordHash
- role (admin, organization_staff)
- organizationId (FK, nullable)
- createdAt, updatedAt

## API Endpoints Summary

### Public Endpoints
```
POST   /api/applications              - Submit application
GET    /api/applications/:id/result   - Get matched organizations for the application
```

### Protected Endpoints (Admin)
```
GET    /api/applications              - List all applications
GET    /api/applications/:id          - Get application details
PATCH  /api/applications/:id          - Update application
DELETE /api/applications/:id          - Delete application
GET    /api/applications/export       - Export to CSV

GET    /api/organizations             - List all organizations
POST   /api/organizations             - Create organization
PATCH  /api/organizations/:id         - Update organization
DELETE /api/organizations/:id         - Delete organization

POST   /api/auth/login                - Login
POST   /api/auth/logout               - Logout
GET    /api/auth/me                   - Get current user
```

## Security Considerations

1. **Data Protection**
   - Encrypt sensitive data at rest (income, SSN if collected)
   - Use HTTPS for all communications
   - Implement rate limiting on submission endpoint
   - Sanitize all user inputs

2. **Access Control**
   - Require authentication for all admin endpoints
   - Implement role-based access control
   - Organization staff can only view their assigned applications
   - Admins can view all applications

3. **Privacy**
   - Do not expose applicant data in public endpoints
   - Implement data retention policy
   - Allow applicants to request data deletion (GDPR/CCPA)
   - Log all access to sensitive data

4. **Application Security**
   - Validate all inputs on backend
   - Prevent SQL injection via TypeORM parameterization
   - Prevent XSS via proper output encoding
   - Implement CSRF protection
   - Use secure session management

## Accessibility Considerations

1. **Form Accessibility**
   - Ensure all form fields have proper labels
   - Implement keyboard navigation
   - Add ARIA labels where needed
   - Ensure sufficient color contrast
   - Test with screen readers

2. **Admin Interface Accessibility**
   - Ensure tables are accessible
   - Provide alternative text for images
   - Support keyboard-only navigation
   - Provide skip links

## Maintenance & Support Plan

1. **Documentation**
   - API documentation (OpenAPI/Swagger)
   - Admin user guide
   - Deployment guide
   - Troubleshooting guide

2. **Support Processes**
   - Create issue templates
   - Set up support email
   - Document common issues
   - Create runbook for common tasks

3. **Updates & Maintenance**
   - Regular dependency updates
   - Security patch process
   - Database backup strategy
   - Disaster recovery plan

## Implementation Workflow

### Development Environment Setup

**Prerequisites:**
```bash
# 1. Start PostgreSQL database
docker-compose up -d

# 2. Install dependencies (if not already done)
yarn install

# 3. Run database migrations
yarn migration:up
```

### Development Workflow for Each Phase

**1. Backend Development (Server):**
```bash
# Create new module files in apps/server/src/
# After creating entities, generate migration:
yarn migration:generate apps/server/src/migrations/MigrationName

# Run server (generates OpenAPI spec):
yarn start:server

# Regenerate client package:
yarn client:generate
```

**2. Frontend Development (Admin):**
```bash
# Start development servers (both server + admin):
yarn start

# Or start individually:
yarn start:admin    # Vite dev server on :5173
yarn start:server   # NestJS with watch mode

# Access admin app: http://localhost:3000/admin
# Access API docs: http://localhost:3000/api
```

**3. Testing:**
```bash
# Run all tests:
yarn test

# Run linters:
yarn lint

# Build everything:
yarn build
```

## Next Steps

1. **Review and Approve Plan**: Ensure stakeholders agree with the phased approach
2. **Prioritize MVP Scope**: Confirm Phases 1-4 are sufficient for initial release
3. **Begin Phase 1**: Start with server modules
   - Create ApplicationsModule first (entities, DTOs, services, controllers)
   - Then create OrganizationsModule
   - Generate migrations and seed organization data
4. **Phase 2**: Add matching logic to ApplicationService
5. **Phase 3**: Create public-facing form views in admin app
6. **Phase 4**: Build admin management interface
7. **Continuous Testing**: Test each phase before moving to next
8. **Iterate**: Gather feedback and adjust

## Questions to Resolve Before Starting

1. **Data Retention**: How long should applications be kept in the system?
2. **Privacy**: Are there specific privacy regulations to comply with (HIPAA, GDPR, etc.)?
3. **Integration**: Do organizations have their own systems we need to integrate with?
4. **Verification**: Should we verify applicant information (income, address, etc.)?
5. **Waitlist**: How should we handle when no organizations are matched?
6. **Follow-up**: How do organizations report back on application status?
7. **Eligibility**: Are there hard eligibility requirements to check before submission?
8. **Service Areas**: Do organizations have specific geographic boundaries?
9. **Household Members**: Should we collect household member details in MVP or defer to later phase?
10. **Status Workflow**: What are the exact application status transitions?
