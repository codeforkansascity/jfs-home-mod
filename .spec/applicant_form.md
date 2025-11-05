# Home Modification Coalition of KC Application - Development Plan

## Project Context

This development plan outlines the implementation of a complete application collection system for the Home Modification Coalition of KC. The system will collect applicant information through a multi-step form and route applications to appropriate partner organizations based on criteria.

### Current State (main branch)

The application currently has:
- **Frontend**: Vue 3 + PrimeVue UI components
- **Existing Form**: `ApplicantForm.vue` with basic contact and household information
- **Result Page**: `ApplicationResult.vue` showing matched organizations
- **Partner Organizations**: Habitat for Humanity, HopeBuilders, Jewish Family Services of KC
- **Architecture**: Frontend-only application (no backend yet)

### Existing Form Fields in ApplicantForm.vue

The current form collects:
- **Contact Information**: First name, last name, phone, email
- **Repair Description**: Textarea for needed repairs/modifications
- **Household Information**:
  - Home ownership (rent/own)
  - Annual income
  - Household count
  - Household members (name, DOB)
- **Address**: Street, line 2, city, state, zip

## Development Goals

1. **Maintain Form Fields**: Keep all existing fields in `ApplicantForm.vue`
2. **Add Backend Infrastructure**: Create NestJS backend for data persistence
3. **Implement Organization Matching**: Logic to route applications to appropriate organizations
4. **Admin Interface**: Allow organizations to view and manage applications
5. **Email Notifications**: Notify organizations of new applications
6. **Data Export**: Allow organizations to export application data

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (Vue 3)                       │
│  ┌──────────────────┐           ┌──────────────────┐       │
│  │ ApplicantForm.vue│──Submit──>│ApplicationResult │       │
│  │  (Public)        │           │    (Public)      │       │
│  └──────────────────┘           └──────────────────┘       │
│                                                              │
│  ┌──────────────────────────────────────────────────┐      │
│  │         Admin Views (Protected)                  │      │
│  │  - Application List                              │      │
│  │  - Application Detail                            │      │
│  │  - Organization Management                       │      │
│  └──────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend (NestJS)                         │
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │  Applications    │  │  Organizations   │               │
│  │  Module          │  │  Module          │               │
│  └──────────────────┘  └──────────────────┘               │
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │  Matching        │  │  Notifications   │               │
│  │  Service         │  │  Service         │               │
│  └──────────────────┘  └──────────────────┘               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Database (PostgreSQL)                    │
│  - applications                                              │
│  - household_members                                         │
│  - organizations                                             │
│  - application_organizations (matching junction)            │
│  - users (for admin access)                                 │
└─────────────────────────────────────────────────────────────┘
```

## Phase 1: Backend Foundation

### 1.1 Setup NestJS Backend

**Tasks:**
- [ ] Create `apps/server` directory with NestJS boilerplate
- [ ] Configure TypeORM with PostgreSQL
- [ ] Set up base entities with common fields (id, createdAt, updatedAt)
- [ ] Configure environment variables (DATABASE_URL, JWT_SECRET, etc.)
- [ ] Add Docker Compose for local PostgreSQL database

**Files to Create:**
```
apps/server/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── config/
│   │   └── app.config.ts
│   ├── database/
│   │   └── database.module.ts
│   └── common/
│       └── entities/
│           └── base.entity.ts
├── package.json
└── tsconfig.json
```

### 1.2 Create Application Entity & Module

**Entity Structure:**
```typescript
// apps/server/src/applications/entities/application.entity.ts
@Entity()
export class Application extends BaseEntity {
  // Contact Information
  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  phone: string;

  @Column()
  email: string;

  // Repair Description
  @Column('text')
  repairDescription: string;

  // Household Information
  @Column()
  homeOwnership: 'rent' | 'own';

  @Column('decimal', { precision: 10, scale: 2 })
  annualIncome: number;

  @Column('int')
  householdCount: number;

  @OneToMany(() => HouseholdMember, member => member.application, { cascade: true })
  householdMembers: HouseholdMember[];

  // Address (embedded)
  @Column()
  street: string;

  @Column({ nullable: true })
  addressLine2: string;

  @Column()
  city: string;

  @Column()
  state: string;

  @Column()
  zip: string;

  // Application Status
  @Column({
    type: 'enum',
    enum: ['submitted', 'under_review', 'matched', 'contacted', 'completed'],
    default: 'submitted'
  })
  status: string;

  // Organization Matches
  @ManyToMany(() => Organization, organization => organization.applications)
  @JoinTable({ name: 'application_organizations' })
  organizations: Organization[];

  // Tracking
  @Column({ type: 'timestamp', nullable: true })
  submittedAt: Date;

  @Column({ nullable: true })
  submittedIp: string;
}

// apps/server/src/applications/entities/household-member.entity.ts
@Entity()
export class HouseholdMember extends BaseEntity {
  @Column()
  name: string;

  @Column({ type: 'date' })
  dateOfBirth: Date;

  @ManyToOne(() => Application, application => application.householdMembers, { onDelete: 'CASCADE' })
  application: Application;

  @Column()
  applicationId: string;
}
```

**Tasks:**
- [ ] Create `Application` entity with all form fields
- [ ] Create `HouseholdMember` entity for household members
- [ ] Generate TypeORM migration
- [ ] Create ApplicationsModule
- [ ] Create ApplicationsController with CRUD endpoints
- [ ] Create ApplicationsService with business logic

**Endpoints:**
```
POST   /api/applications          - Submit new application
GET    /api/applications          - List applications (admin)
GET    /api/applications/:id      - Get application details (admin)
PATCH  /api/applications/:id      - Update application status (admin)
DELETE /api/applications/:id      - Delete application (admin)
GET    /api/applications/export   - Export applications to CSV (admin)
```

### 1.3 Create Organization Entity & Module

**Entity Structure:**
```typescript
// apps/server/src/organizations/entities/organization.entity.ts
@Entity()
export class Organization extends BaseEntity {
  @Column()
  name: string;

  @Column('text')
  description: string;

  @Column({ nullable: true })
  logoUrl: string;

  @Column()
  email: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  website: string;

  // Matching Criteria
  @Column({ default: true })
  active: boolean;

  @Column('simple-array', { nullable: true })
  serviceTypes: string[]; // e.g., ['accessibility', 'weatherization', 'repairs']

  @Column({ type: 'int', nullable: true })
  maxIncome: number; // Maximum household income threshold

  @Column({ nullable: true })
  serviceArea: string; // Geographic area served

  @ManyToMany(() => Application, application => application.organizations)
  applications: Application[];
}
```

**Tasks:**
- [ ] Create `Organization` entity
- [ ] Generate TypeORM migration
- [ ] Create OrganizationsModule
- [ ] Create OrganizationsController
- [ ] Create OrganizationsService
- [ ] Seed database with existing organizations (Habitat, HopeBuilders, JFS)

**Endpoints:**
```
GET    /api/organizations         - List organizations
GET    /api/organizations/:id     - Get organization details
POST   /api/organizations         - Create organization (admin)
PATCH  /api/organizations/:id     - Update organization (admin)
DELETE /api/organizations/:id     - Delete organization (admin)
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

## Phase 3: Frontend Integration

### 3.1 Create API Client Package

**Tasks:**
- [ ] Create `packages/client` directory
- [ ] Set up OpenAPI/Swagger documentation in NestJS
- [ ] Generate TypeScript API client from OpenAPI spec
- [ ] Create Vue composables (`useApi()`, `useApplications()`, etc.)
- [ ] Configure API base URL and CORS

**Files to Create:**
```
packages/client/
├── src/
│   ├── api/           # Generated API client
│   ├── vue/           # Vue composables
│   │   ├── useApi.ts
│   │   ├── useApplications.ts
│   │   └── useOrganizations.ts
│   └── types/         # Shared types
└── package.json
```

### 3.2 Update ApplicantForm.vue

**Tasks:**
- [ ] Keep all existing form fields (no changes to UI)
- [ ] Replace mock `submitForm()` with API call to POST /api/applications
- [ ] Add form validation (required fields, email format, phone format)
- [ ] Add loading state during submission
- [ ] Handle submission errors with user-friendly messages
- [ ] Store submission ID for result page

**Changes to ApplicantForm.vue:**
```typescript
// apps/web/src/views/application/ApplicantForm.vue
<script lang="ts" setup>
import { useApplications } from '@/composables/useApplications';

const { submitApplication, loading, error } = useApplications();

async function submitForm() {
  try {
    const result = await submitApplication(form);
    // Navigate to result page with application ID
    router.push({
      name: RouteNames.Application.ApplicationResult,
      params: { id: result.id }
    });
  } catch (err) {
    // Show error message to user
    console.error('Submission failed:', err);
  }
}
</script>
```

### 3.3 Update ApplicationResult.vue

**Tasks:**
- [ ] Fetch matched organizations from API instead of hardcoding
- [ ] Receive application ID from route params
- [ ] Display application status
- [ ] Show only organizations matched to the application
- [ ] Implement "Print" functionality
- [ ] Implement "Email me these details" functionality

**Changes to ApplicationResult.vue:**
```typescript
// apps/web/src/views/application/ApplicationResult.vue
<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useApplications } from '@/composables/useApplications';

const route = useRoute();
const applicationId = route.params.id as string;

const { application, loading } = useApplications(applicationId);

// application.organizations contains matched organizations
</script>
```

## Phase 4: Admin Interface

### 4.1 Authentication & Authorization

**Tasks:**
- [ ] Create `AuthModule` with JWT authentication
- [ ] Create `User` entity with roles (admin, organization_staff)
- [ ] Implement login/logout endpoints
- [ ] Create auth guards for protected routes
- [ ] Add JWT to API client for authenticated requests
- [ ] Create login page in frontend
- [ ] Add route guards for admin pages

### 4.2 Application Management Views

**Tasks:**
- [ ] Create `ApplicationList.vue` - List all applications with filtering/sorting
- [ ] Create `ApplicationDetail.vue` - View full application details
- [ ] Add status update functionality
- [ ] Add notes/comments system for applications
- [ ] Create export functionality (CSV/Excel)

**Files to Create:**
```
apps/web/src/views/admin/
├── ApplicationList.vue
├── ApplicationDetail.vue
└── Dashboard.vue
```

**ApplicationList.vue Features:**
- Paginated table with all applications
- Filter by status, date range, organization
- Search by name, email, address
- Sort by submission date, status, etc.
- Bulk actions (export, assign to organization)

**ApplicationDetail.vue Features:**
- Display all application data
- Show matched organizations
- Update application status
- Add internal notes
- View submission history
- Contact applicant (email/phone)

### 4.3 Update Organization Management

**Tasks:**
- [ ] Update `OrganizationList.vue` to use API
- [ ] Update `EditOrganization.vue` to use API
- [ ] Add organization logo upload
- [ ] Add matching criteria configuration
- [ ] Show applications assigned to organization

## Phase 5: Notifications & Communication

### 5.1 Email Notifications

**Tasks:**
- [ ] Set up email service (SendGrid, AWS SES, or Nodemailer)
- [ ] Create email templates for:
  - Applicant confirmation email
  - Organization notification of new application
  - Application status updates
- [ ] Implement notification service
- [ ] Send emails on application submission
- [ ] Implement "Email me these details" from result page

### 5.2 Applicant Notifications

**Tasks:**
- [ ] Send confirmation email immediately after submission
- [ ] Include application summary and next steps
- [ ] Include matched organizations contact info
- [ ] Provide link to view application status (optional)

### 5.3 Organization Notifications

**Tasks:**
- [ ] Notify matched organizations of new applications
- [ ] Include applicant summary and link to full details (requires auth)
- [ ] Configure notification preferences per organization
- [ ] Implement daily/weekly digest emails (optional)

## Phase 6: Additional Features

### 6.1 Application Status Tracking

**Tasks:**
- [ ] Create public status lookup page (by email + confirmation code)
- [ ] Allow applicants to view their application status
- [ ] Show which organizations have been contacted
- [ ] Show expected timeline

### 6.2 Document Management

**Tasks:**
- [ ] Allow applicants to upload supporting documents (proof of income, photos, etc.)
- [ ] Create file storage module (local or S3)
- [ ] Add file upload to application form (optional step)
- [ ] Allow admins to request additional documents

### 6.3 Reporting & Analytics

**Tasks:**
- [ ] Create dashboard with application statistics
- [ ] Track metrics: submissions per month, average processing time, match rates
- [ ] Generate reports for organizations
- [ ] Export data for grant reporting

### 6.4 Multi-language Support

**Tasks:**
- [ ] Add i18n support to frontend
- [ ] Translate form to Spanish (primary need in KC area)
- [ ] Allow language selection on form
- [ ] Translate email templates

## Phase 7: Testing & Quality Assurance

### 7.1 Backend Testing

**Tasks:**
- [ ] Write unit tests for services (ApplicationsService, MatchingService)
- [ ] Write integration tests for API endpoints
- [ ] Test database migrations
- [ ] Test email notifications
- [ ] Test matching algorithm with various scenarios

### 7.2 Frontend Testing

**Tasks:**
- [ ] Test form validation
- [ ] Test submission flow (happy path and error cases)
- [ ] Test admin views with different user roles
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Mobile responsiveness testing

### 7.3 E2E Testing

**Tasks:**
- [ ] Set up Playwright or Cypress
- [ ] Test complete application submission flow
- [ ] Test admin workflow (login, view application, update status)
- [ ] Test email delivery in staging environment

## Phase 8: Deployment & DevOps

### 8.1 Infrastructure Setup

**Tasks:**
- [ ] Set up production database (managed PostgreSQL)
- [ ] Configure production environment variables
- [ ] Set up email service credentials
- [ ] Set up file storage (S3 or equivalent)
- [ ] Configure SSL certificates

### 8.2 CI/CD Pipeline

**Tasks:**
- [ ] Create GitHub Actions or GitLab CI pipeline
- [ ] Automate tests on PR
- [ ] Automate builds for staging/production
- [ ] Set up database migrations in deployment pipeline
- [ ] Configure automatic deploys to staging

### 8.3 Monitoring & Logging

**Tasks:**
- [ ] Set up application monitoring (Sentry, LogRocket)
- [ ] Configure structured logging
- [ ] Set up uptime monitoring
- [ ] Create alerts for errors and downtime
- [ ] Set up performance monitoring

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
GET    /api/applications/:id/status   - Get application status (with code)
POST   /api/applications/:id/email    - Email application details
GET    /api/organizations             - List active organizations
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

## Performance Considerations

1. **Database Optimization**
   - Index frequently queried fields (email, status, submittedAt)
   - Use database migrations for schema changes
   - Implement soft deletes for auditing

2. **Frontend Optimization**
   - Lazy load admin views
   - Implement form autosave (localStorage)
   - Optimize images and assets
   - Use pagination for large lists

3. **API Optimization**
   - Implement caching for organization list
   - Use pagination for application lists
   - Optimize database queries (eager loading)
   - Implement request timeouts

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

## Success Metrics

1. **Application Metrics**
   - Number of applications submitted
   - Average time to match organizations
   - Percentage of applications contacted
   - User drop-off rate in form

2. **System Metrics**
   - API response times
   - Error rates
   - Uptime percentage
   - Page load times

3. **User Satisfaction**
   - Applicant feedback
   - Organization feedback
   - Time to first contact
   - Overall process satisfaction

## Timeline Estimate

- **Phase 1** (Backend Foundation): 2-3 weeks
- **Phase 2** (Matching Logic): 1 week
- **Phase 3** (Frontend Integration): 1-2 weeks
- **Phase 4** (Admin Interface): 2-3 weeks
- **Phase 5** (Notifications): 1 week
- **Phase 6** (Additional Features): 2-4 weeks (prioritize based on needs)
- **Phase 7** (Testing): 1-2 weeks
- **Phase 8** (Deployment): 1 week

**Total Estimated Time**: 11-19 weeks (depending on feature prioritization)

**MVP Scope** (8-10 weeks):
- Phases 1-5 only
- Skip document management, advanced reporting, multi-language
- Basic admin interface without advanced filtering

## Next Steps

1. Review this plan with stakeholders
2. Prioritize features for MVP vs. future phases
3. Set up development environment
4. Begin Phase 1: Backend Foundation
5. Establish regular check-ins and demos

## Questions to Resolve

1. **Data Retention**: How long should applications be kept in the system?
2. **Privacy**: Are there specific privacy regulations to comply with (HIPAA, GDPR, etc.)?
3. **Integration**: Do organizations have their own systems we need to integrate with?
4. **Verification**: Should we verify applicant information (income, address, etc.)?
5. **Waitlist**: How should we handle when no organizations are matched?
6. **Follow-up**: How do organizations report back on application status?
7. **Eligibility**: Are there hard eligibility requirements to check before submission?
8. **Service Areas**: Do organizations have specific geographic boundaries?
