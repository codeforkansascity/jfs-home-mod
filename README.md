# Admin Template v2

A modern full-stack admin application template built with NestJS and Vue 3. This template provides a complete foundation for building admin panels with authentication, role-based permissions, and a clean architecture.

## Overview

This project is a monorepo containing a NestJS backend API, a Vue 3 frontend admin interface, and an auto-generated TypeScript API client. It demonstrates modern patterns for building scalable, maintainable admin applications with strong typing across the full stack.

## What's Included

### Backend (NestJS)
- **NestJS Framework**: Modern, TypeScript-first framework for building efficient server-side applications
- **TypeORM**: Database ORM with PostgreSQL integration and migration support
- **JWT Authentication**: Secure authentication with access tokens and session management
- **Role-Based Permissions**: Fine-grained authorization system with roles and permissions
- **Swagger/OpenAPI**: Auto-generated API documentation and OpenAPI specification
- **WebSocket Support**: Real-time communication capabilities via `@nestjs/platform-ws`
- **Storage Module**: Pluggable storage system supporting local filesystem and AWS S3
- **Graceful Shutdown**: Proper shutdown handling for production environments

### Frontend (Vue 3)
- **Vue 3**: Modern, reactive frontend framework with Composition API
- **Vite**: Lightning-fast development server and build tool
- **Vue Router**: Client-side routing with authentication guards
- **Pinia**: State management with TypeScript support
- **CoreUI**: Professional UI component library
- **TipTap**: Rich text editor for content management
- **Auto-generated API Client**: Type-safe API client generated from OpenAPI spec

### Client Package
- **TypeScript API Client**: Auto-generated from server OpenAPI specification
- **Vue Composables**: `useApi()` and `useWebsocketClient()` for easy integration
- **Axios-based**: HTTP client with interceptors for authentication and error handling
- **WebSocket Client**: Base implementation for real-time features

### DevOps
- **Yarn Workspaces**: Monorepo management with dependency optimization
- **Docker**: Production-ready Dockerfile for deployment
- **Docker Compose**: Local PostgreSQL database for development
- **GitLab CI/CD**: Automated build, test, and deployment pipeline
- **Heroku Deployment**: Ready for deployment to Heroku

## Getting Started

### Prerequisites

- **Node.js**: v20 or higher
- **Yarn**: v1.22 or higher
- **Docker**: For running PostgreSQL locally
- **Git**: For version control

### Initial Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd admin-template-v2
   ```

2. **Install dependencies**
   ```bash
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   The default `.env` file includes:
   - `DATABASE_URL`: PostgreSQL connection string
   - `JWT_SECRET`: Secret key for JWT token signing
   - `DATABASE_LOGS`: Enable/disable database query logging

4. **Start the PostgreSQL database**
   ```bash
   docker-compose up -d
   ```

   This starts a PostgreSQL instance on port 5432 with the credentials from `.env`.

6. **Start the development servers**
   ```bash
   yarn start
   ```

   This starts both:
   - NestJS backend on `http://localhost:3001`
   - Vite dev server on `http://localhost:5173` (proxied through backend)

7. **Access the application**

   Open your browser to `http://localhost:3001`

   The root URL redirects to the admin interface at `/admin`.
   API documentation is available at `/api`.

### Default Credentials

For first time runs you can log in with the default admin account: `admin`/`admin`.

## Development Workflow

### Running the Application

```bash
# Start both frontend and backend
yarn start

# Start individually
yarn start:admin    # Vue frontend only (port 5173)
yarn start:server   # NestJS backend only (port 3000)
```

### Building

```bash
# Build all packages (server -> client -> admin)
yarn build

# Build individually
yarn build:server   # Build NestJS backend
yarn build:client   # Build TypeScript client package
yarn build:admin    # Build Vue frontend for production
```

### Testing & Code Quality

```bash
# Run all tests
yarn test

# Lint all code
yarn lint
```

### Working with the Database

```bash
# Generate a migration from entity changes
yarn migration:generate apps/server/src/migrations/MigrationName

# Create a blank migration file
yarn migration:create apps/server/src/migrations/MigrationName

# Run pending migrations (automatically runs on startup)
yarn migration:up

# Revert the last migration
yarn migration:down

# Show migration status
yarn migration:show
```

### Adding New API Endpoints

When you add or modify API endpoints on the backend, follow this workflow to update the frontend:

1. **Create/modify your NestJS controllers and DTOs**

2. **Build the server** (generates OpenAPI spec)
   ```bash
   yarn build:server
   ```

3. **Regenerate the client package**
   ```bash
   yarn client:generate
   ```

   This reads the OpenAPI spec from `apps/server/dist/api.json` and generates a new TypeScript client.

4. **Use the updated API in your Vue components**
   ```typescript
   import { useApi } from '@dimensional-innovations/admin-template-client';

   const api = useApi();
   const users = await api.listUsers();
   ```

## Project Structure

```
admin-template-v2/
├── apps/
│   ├── admin/              # Vue 3 frontend application
│   │   ├── src/
│   │   │   ├── components/ # Reusable Vue components
│   │   │   ├── views/      # Page components
│   │   │   ├── router/     # Vue Router configuration
│   │   │   ├── stores/     # Pinia state stores
│   │   │   └── composables/# Vue composables
│   │   └── package.json
│   └── server/             # NestJS backend application
│       ├── src/
│       │   ├── app/        # Core application module
│       │   ├── auth/       # Authentication & authorization
│       │   ├── database/   # Database configuration
│       │   ├── storage/    # File storage (local/S3)
│       │   ├── migrations/ # TypeORM migrations
│       │   └── common/     # Shared utilities
│       └── package.json
├── packages/
│   └── client/             # Generated TypeScript API client
│       ├── src/
│       │   ├── api/        # Generated Axios client
│       │   ├── vue/        # Vue composables
│       │   └── websockets/ # WebSocket client
│       └── package.json
├── docker-compose.yml      # PostgreSQL for development
├── Dockerfile              # Production container
├── .gitlab-ci.yml          # CI/CD pipeline
└── package.json            # Root workspace config
```

## Deployments

### Publishing a New Version

This project uses GitLab CI/CD for automated deployments. The pipeline is triggered by git tags.

#### 1. Prepare for Release

Ensure all changes are committed and pushed to the `main` branch:

```bash
git add .
git commit -m "Prepare for release vX.Y.Z"
git push origin main
```

#### 2. Create a Git Tag

Use `yarn version` to create a new tag:

```bash
# Create a tag (use semantic versioning)
yarn version 1.0.0

# Push the tag to GitLab
git push
git push --tags
```

#### 3. Automated Deployment Process

When you push a tag, GitLab CI automatically:

1. **Builds the application**
   - Installs dependencies
   - Builds server, client package, and admin frontend
   - Runs linters

2. **Creates Docker images**
   - Builds a production Docker image
   - Tags it with the commit SHA and version tag
   - Pushes to GitLab Container Registry

3. **Deploys to Heroku**
   - Pulls the tagged Docker image
   - Pushes to Heroku registry
   - Releases the new version

4. **Publishes the client package**
   - Updates package version to match git tag
   - Publishes `@dimensional-innovations/admin-template-client` to GitLab Package Registry

#### Environment Variables for Deployment

Ensure these are configured in GitLab CI/CD settings:

- `CI_REGISTRY_USER`: GitLab registry username
- `CI_REGISTRY_PASSWORD`: GitLab registry password/token
- `HEROKU_API_KEY`: Heroku API key for deployments
- `HEROKU_APP`: Heroku app name

## Environment Variables

### Required

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for signing JWT tokens

### Optional

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode (development/production)
- `LOG_LEVEL`: Winston log level (default: debug)
- `REQUEST_LIMIT`: Request body size limit
- `API_PREFIX`: API base path (default: /api)
- `ADMIN_PREFIX`: Admin UI base path (default: /admin)

### Storage Configuration

For AWS S3 storage:
- `STORAGE_PROVIDER`: Set to `s3`
- `AWS_REGION`: AWS region
- `AWS_ACCESS_KEY_ID`: AWS access key
- `AWS_SECRET_ACCESS_KEY`: AWS secret key
- `S3_BUCKET`: S3 bucket name
