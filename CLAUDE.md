# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an admin template built with NestJS (backend) and Vue 3 (frontend), managed as a Yarn workspaces monorepo. The project is an experiment in creating a new approach to Centro using modern frameworks and patterns.

**Key technologies:**
- Backend: NestJS with TypeORM, PostgreSQL, JWT authentication
- Frontend: Vue 3 with Vite, CoreUI, Pinia, Vue Router
- Client Package: Auto-generated TypeScript API client from OpenAPI/Swagger
- Monorepo: Yarn workspaces with multiple apps and packages

## Common Commands

### Development
```bash
# Start both server and admin frontend in parallel
yarn start

# Start individual apps
yarn start:admin    # Starts Vite dev server on port 5173
yarn start:server   # Starts NestJS with watch mode

# Database (requires PostgreSQL running via docker-compose)
docker-compose up -d  # Start PostgreSQL database
```

### Building
```bash
# Build all packages in correct order (server -> client -> admin)
yarn build

# Build individual packages
yarn build:server
yarn build:client
yarn build:admin
```

### Testing & Linting
```bash
yarn test           # Run all tests
yarn lint           # Lint all packages
```

### Database Migrations
```bash
# Generate migration from entity changes
yarn migration:generate apps/server/src/migrations/MigrationName

# Create blank migration
yarn migration:create apps/server/src/migrations/MigrationName

# Run pending migrations
yarn migration:up

# Revert last migration
yarn migration:down

# Show migration status
yarn migration:show
```

### Client Package Generation
```bash
# Regenerate TypeScript API client from OpenAPI spec
yarn client:generate
```

This requires building the server first (generates `apps/server/dist/api.json`), then runs the OpenAPI generator to create the client package.

### Custom Commands
```bash
# Run nest-commander CLI commands
yarn command
```

## Architecture

### Monorepo Structure

```
apps/
  admin/          - Vue 3 frontend (Vite)
  server/         - NestJS backend API
packages/
  client/         - Generated TypeScript API client and Vue composables
```

### Backend Architecture (NestJS)

**Core Modules:**
- `AppModule` - Root module with core configuration, health checks, timeout interceptor
- `DatabaseModule` - TypeORM integration with forRoot/forFeature pattern for lazy loading entities
- `AuthModule` - Authentication with JWT, local strategy, users, roles, and permissions
- `StorageModule` - Pluggable storage (local filesystem or S3) with media management

**Key Patterns:**
- All entities extend `BaseEntity` (provides `id`, `createdAt`, `updatedAt`)
- Dynamic modules pattern: `DatabaseModule.forFeature()` and `StorageModule.forRootAsync()`
- Guards: `JwtAuthGuard`, `LocalAuthGuard`, `PermissionGuard`
- Decorators: `@Authorize()`, `@Permissions()`, `@User()`
- WebSocket support via `@nestjs/platform-ws` and `BaseGateway` base class
- Entity not found errors handled globally via `EntityNotFoundExceptionFilter`

**API Documentation:**
- Swagger/OpenAPI available at `/api` when running
- OpenAPI spec exported to `apps/server/dist/api.json` on build
- Operation IDs follow pattern: `{methodKey}{ControllerName}` (e.g., `listUsers`, `createRole`)

**Configuration:**
- Environment variables loaded via `@nestjs/config` with `app.config.ts`
- Required: `DATABASE_URL`, `JWT_SECRET`
- Dev/prod modes: In development, admin requests proxy to Vite dev server; in production, serves built admin from `public/` folder

### Frontend Architecture (Vue 3)

**Core Structure:**
- Router with nested layouts: `AppLayout` (authenticated), `DefaultLayout` (content wrapper)
- Auth guard checks authentication on all routes except `/login`
- Pinia stores for state management
- Axios interceptor for handling 401 redirects

**Client Integration:**
- Uses `@dimensional-innovations/admin-template-client` package
- Vue composables: `useApi()` provides typed API client, `useWebsocketClient()` for WebSocket connections
- API plugin (`ApiPlugin`) configures base URL and auth tokens globally

**Key Views:**
- Auth management: User CRUD, Role CRUD with permissions
- Home dashboard
- Login page

### Client Package (TypeScript)

Located in `packages/client/`, this package is auto-generated from the server's OpenAPI specification:

**Contents:**
- `src/api/` - Generated Axios-based API client (TypeScript)
- `src/vue/` - Vue 3 composables (`useApi`, `useWebsocketClient`, `ApiPlugin`)
- `src/websockets/` - Base WebSocket client implementation

**Workflow:**
1. Server builds → generates `api.json`
2. OpenAPI Generator creates TypeScript client from spec
3. Client package builds with TypeScript
4. Admin app imports the package

## Development Workflow

1. **Start database**: `docker-compose up -d`
2. **Run migrations**: `yarn migration:up`
3. **Start dev servers**: `yarn start` (runs both frontend and backend)
4. **Access admin UI**: Navigate to `http://localhost:3000` (proxies to frontend on `:5173`)
5. **API docs**: Available at `http://localhost:3000/api`

**When adding API endpoints:**
1. Create/modify controllers and DTOs in server
2. Build server: `yarn build:server`
3. Regenerate client: `yarn client:generate`
4. Use updated API methods in admin frontend via `useApi()`

## Authentication & Authorization

- **Authentication**: JWT-based with refresh token stored in `UserSession` entity
- **Authorization**: Role-based with granular permissions
  - Use `@Authorize()` decorator on controllers/routes
  - Use `@Permissions()` with `PermissionGuard` for fine-grained control
- **Current user**: Access via `@User()` decorator in controllers

## Storage

The `StorageModule` provides pluggable storage:
- **Local**: Files stored in filesystem (development)
- **S3**: AWS S3 integration (production)
- **Media entity**: Tracks uploaded files with metadata
- Configuration via `STORAGE` config object in environment

## CI/CD

GitLab CI pipeline (`.gitlab-ci.yml`):
1. **build**: Install dependencies, build all packages
2. **build_lint**: Run linters
3. **build_docker**: Create Docker image
4. **build_docker_latest**: Tag with version on git tags
5. **deploy_heroku**: Deploy to Heroku on tags
6. **deploy_client_package**: Publish client package to GitLab registry on tags

Docker image uses `node:20-alpine` and runs production build.

## Important Notes

- **Database**: TypeORM with PostgreSQL, migrations required for schema changes
- **Base path**: Admin app served at `/admin`, API at `/api` (configurable via `ADMIN_PREFIX` and `API_PREFIX`)
- **Root redirect**: `/` redirects to `/admin`
- **Request limits**: Configurable via `REQUEST_LIMIT` config
- **Graceful shutdown**: Integrated via `nestjs-graceful-shutdown`
- **Logging**: Winston logger with nest-like formatting
