# ProjectFlow - Implementation Plan

**Version:** 1.0
**Date:** February 2026
**Scope:** Phase 1 MVP + Ideas Battlefield

---

## Overview

This plan outlines the step-by-step implementation of ProjectFlow MVP. The development is organized into **8 milestones**, designed to be completed incrementally with working functionality at each stage.

---

## Milestone Summary

| # | Milestone | Key Deliverables |
|---|-----------|------------------|
| 1 | Project Setup | Monorepo, tooling, CI/CD, dev environment |
| 2 | Authentication System | Registration, login, JWT, roles |
| 3 | Core Data Models | Users, projects, tasks, clients |
| 4 | Project Management | CRUD, Kanban, assignments, milestones |
| 5 | Personal Workspace | Dashboard, my tasks, notifications |
| 6 | Real-time Chat | Channels, messages, Socket.io |
| 7 | Ideas Battlefield | AI pipeline, 7 personas, CEO decisions |
| 8 | Polish & Deploy | Testing, optimization, deployment |

---

## Milestone 1: Project Setup

**Goal:** Establish the development foundation with a fully configured monorepo.

### Tasks

#### 1.1 Initialize Monorepo
- [ ] Create root `package.json` with workspace configuration
- [ ] Set up `pnpm-workspace.yaml` for pnpm workspaces
- [ ] Create directory structure:
  ```
  projectflow/
  ├── apps/
  │   ├── web/
  │   └── api/
  ├── packages/
  │   └── shared-types/
  ├── docker/
  └── scripts/
  ```

#### 1.2 Frontend Setup (apps/web)
- [ ] Initialize Vite + React + TypeScript project
- [ ] Install and configure:
  - Tailwind CSS
  - Shadcn/ui components
  - React Router v6
  - Zustand
  - TanStack React Query
  - Socket.io client
  - React Hook Form + Zod
- [ ] Set up feature-based folder structure
- [ ] Configure ESLint + Prettier
- [ ] Create base layout components

#### 1.3 Backend Setup (apps/api)
- [ ] Initialize Python project with `pyproject.toml`
- [ ] Set up FastAPI application structure
- [ ] Install and configure:
  - SQLAlchemy 2.0 (async)
  - Alembic for migrations
  - Pydantic v2
  - python-socketio
  - python-jose (JWT)
  - passlib (password hashing)
  - LangChain
  - Celery + Redis
- [ ] Configure module-based folder structure
- [ ] Set up pytest for testing
- [ ] Create configuration management (settings.py)

#### 1.4 Database Setup
- [ ] Create PostgreSQL Docker container
- [ ] Create Redis Docker container
- [ ] Set up Alembic migrations
- [ ] Create initial migration with tenant infrastructure

#### 1.5 Docker & Development Environment
- [ ] Create `docker-compose.yml` for local development
- [ ] Create Dockerfiles for web and api
- [ ] Create `.env.example` files
- [ ] Set up hot-reload for both frontend and backend
- [ ] Create `scripts/setup.sh` for first-time setup

#### 1.6 Shared Types Package
- [ ] Create TypeScript package for shared types
- [ ] Define base entity types (User, Project, Task, etc.)
- [ ] Configure build and export

### Deliverables
- Working local development environment
- Both apps running with hot reload
- PostgreSQL and Redis running in Docker
- Initial database migration applied

---

## Milestone 2: Authentication System

**Goal:** Implement complete authentication with JWT, roles, and multi-tenancy foundation.

### Tasks

#### 2.1 Backend Auth Module
- [ ] Create auth module structure:
  ```
  modules/auth/
  ├── router.py
  ├── schemas.py
  ├── service.py
  └── dependencies.py
  ```
- [ ] Implement password hashing utilities
- [ ] Implement JWT token generation (access + refresh)
- [ ] Create auth endpoints:
  - `POST /auth/register` - Register new user + company
  - `POST /auth/login` - Login and get tokens
  - `POST /auth/refresh` - Refresh access token
  - `POST /auth/logout` - Invalidate refresh token

#### 2.2 User & Tenant Models
- [ ] Create User SQLAlchemy model
- [ ] Create Tenant model (public schema)
- [ ] Create UserTenant association
- [ ] Create Alembic migrations
- [ ] Implement schema-per-tenant creation

#### 2.3 Middleware & Dependencies
- [ ] Implement TenantMiddleware for request scoping
- [ ] Implement `get_current_user` dependency
- [ ] Implement role-based permission checks
- [ ] Create auth decorators for route protection

#### 2.4 Frontend Auth Implementation
- [ ] Create auth store (Zustand)
- [ ] Create API client with interceptors
- [ ] Implement auth pages:
  - Login page
  - Registration page (creates company + first user)
- [ ] Implement protected routes
- [ ] Token refresh logic
- [ ] Persistent auth state

#### 2.5 Role System
- [ ] Define role enum (CEO, CTO, OPS_MANAGER, ACCOUNTANT, TEAM_MEMBER, CONTRACTOR)
- [ ] Implement permission matrix
- [ ] Create role-checking utilities (frontend + backend)

### Deliverables
- User can register a new company and become CEO
- User can login and receive JWT tokens
- Protected routes work on frontend
- Role-based access control functional
- Token refresh working

---

## Milestone 3: Core Data Models

**Goal:** Implement all core database models and their basic CRUD operations.

### Tasks

#### 3.1 Database Models
- [ ] Create Project model
- [ ] Create Task model
- [ ] Create Client model
- [ ] Create Milestone model
- [ ] Create ProjectMember model (many-to-many)
- [ ] Create all relationships and constraints
- [ ] Generate Alembic migrations

#### 3.2 Repository Layer
- [ ] Create base repository with common operations
- [ ] Create ProjectRepository
- [ ] Create TaskRepository
- [ ] Create ClientRepository
- [ ] Create MilestoneRepository

#### 3.3 Service Layer
- [ ] Create ProjectService with business logic
- [ ] Create TaskService with business logic
- [ ] Create ClientService
- [ ] Create MilestoneService

#### 3.4 API Endpoints
- [ ] Projects CRUD endpoints
- [ ] Tasks CRUD endpoints
- [ ] Clients CRUD endpoints
- [ ] Milestones CRUD endpoints
- [ ] Project members management endpoints

#### 3.5 Frontend Types & API
- [ ] Update shared-types with all entities
- [ ] Create React Query hooks for all entities
- [ ] Create API service functions

### Deliverables
- All core models created with migrations
- Full CRUD API for projects, tasks, clients, milestones
- Frontend API layer ready for UI integration

---

## Milestone 4: Project Management

**Goal:** Build the complete Project Hub with task management features.

### Tasks

#### 4.1 Project List & Detail Pages
- [ ] Project listing page with filters
- [ ] Project detail page layout
- [ ] Project creation modal
- [ ] Project editing
- [ ] Project deletion with confirmation
- [ ] Project member management UI

#### 4.2 Task Management - Kanban View
- [ ] Implement Kanban board component
- [ ] Drag-and-drop task movement (status change)
- [ ] Task card component with key info
- [ ] Task quick-edit from card
- [ ] Task creation modal
- [ ] Task detail modal/page

#### 4.3 Task Management - List View
- [ ] Task list view component
- [ ] Sortable columns
- [ ] Inline editing
- [ ] Bulk actions (assign, change status)
- [ ] Filters (status, assignee, priority)

#### 4.4 Task Features
- [ ] Task assignment (must have owner)
- [ ] Priority levels (low, medium, high, urgent)
- [ ] Due dates with visual indicators
- [ ] Task descriptions (markdown support)
- [ ] Subtasks support
- [ ] Task comments (basic)

#### 4.5 Milestones
- [ ] Milestone list within project
- [ ] Milestone creation/editing
- [ ] Link tasks to milestones
- [ ] Milestone progress tracking
- [ ] Visual milestone timeline

#### 4.6 Ownership Enforcement
- [ ] Validate all projects have owner on creation
- [ ] Validate all tasks have assignee
- [ ] UI prevents saving without required owners
- [ ] Backend validation enforces accountability

### Deliverables
- Fully functional project management system
- Kanban and list views for tasks
- Milestone tracking
- Enforced ownership on all items

---

## Milestone 5: Personal Workspace

**Goal:** Create the "My Workspace" experience for individual team members.

### Tasks

#### 5.1 Dashboard Page
- [ ] Personal dashboard layout
- [ ] Summary cards (tasks due, projects active, etc.)
- [ ] Recent activity feed
- [ ] Quick action buttons

#### 5.2 My Tasks View
- [ ] Unified task list across all projects
- [ ] Filter by project, status, priority
- [ ] Sort by due date, priority
- [ ] Status categories (todo, in progress, done)
- [ ] Quick status update from list

#### 5.3 Calendar View
- [ ] Calendar component integration
- [ ] Display task due dates
- [ ] Display milestones
- [ ] Click to view task details

#### 5.4 Notifications System
- [ ] Notification model (backend)
- [ ] Notification creation service
- [ ] Notification bell icon with count
- [ ] Notification dropdown
- [ ] Mark as read functionality
- [ ] Notification preferences (future)

#### 5.5 User Profile
- [ ] Profile page
- [ ] Edit profile (name, avatar)
- [ ] Change password
- [ ] View assigned projects

### Deliverables
- Personal workspace fully functional
- Team members can see all their tasks in one place
- Calendar view of upcoming deadlines
- Basic notification system

---

## Milestone 6: Real-time Chat

**Goal:** Implement real-time text chat with project channels and direct messages.

### Tasks

#### 6.1 Chat Backend
- [ ] Create chat models (Channel, ChannelMember, Message)
- [ ] Create migrations
- [ ] Implement Socket.io server
- [ ] Socket authentication with JWT
- [ ] Room management (join/leave channels)
- [ ] Message events (send, receive, typing)

#### 6.2 Chat Service
- [ ] Create ChatService
- [ ] Auto-create project channel on project creation
- [ ] Auto-add members to project channels
- [ ] Direct message channel creation
- [ ] Group channel creation
- [ ] Message history with pagination

#### 6.3 Chat API Endpoints
- [ ] `GET /chat/channels` - List user's channels
- [ ] `POST /chat/channels` - Create DM/group channel
- [ ] `GET /chat/channels/{id}/messages` - Get messages (paginated)
- [ ] `POST /chat/channels/{id}/messages` - Send message (REST fallback)

#### 6.4 Frontend Socket Integration
- [ ] Socket service class
- [ ] Socket connection on auth
- [ ] Room subscription management
- [ ] Real-time message handling
- [ ] Typing indicators

#### 6.5 Chat UI Components
- [ ] Channel sidebar/list
- [ ] Message thread view
- [ ] Message input with send
- [ ] Message bubble component
- [ ] Typing indicator display
- [ ] Unread count badges
- [ ] Channel creation modals

#### 6.6 Chat Features
- [ ] Text messages
- [ ] Reply to message (basic)
- [ ] Edit own messages
- [ ] Delete own messages
- [ ] Load more (infinite scroll)
- [ ] Last read tracking

### Deliverables
- Real-time chat working
- Project channels auto-created
- Direct messages functional
- Group chats functional
- Typing indicators and unread counts

---

## Milestone 7: Ideas Battlefield

**Goal:** Implement the AI-powered idea validation pipeline with all 7 personalities.

### Tasks

#### 7.1 Ideas Backend Models
- [ ] Create Idea model
- [ ] Create IdeaStage model
- [ ] Create migrations
- [ ] Define status flow (submitted → in_pipeline → completed → approved/rejected/shelved)

#### 7.2 AI Service Layer
- [ ] Create AI service with LangChain
- [ ] Implement provider abstraction (Claude/OpenAI)
- [ ] Create persona prompts for all 7 personalities:
  1. The Critic
  2. The Analyst
  3. The Risk Assessor
  4. The Optimist
  5. The Devil's Advocate
  6. The Customer Lens
  7. Company AI (final verdict)
- [ ] Implement structured output parsing
- [ ] Context accumulation between stages

#### 7.3 Battlefield Pipeline Service
- [ ] Create IdeasBattlefieldService
- [ ] Implement sequential processing
- [ ] Stage result storage
- [ ] Progress tracking
- [ ] Error handling and retries
- [ ] Celery task for async processing

#### 7.4 Ideas API Endpoints
- [ ] `POST /ideas` - Submit new idea
- [ ] `GET /ideas` - List ideas (with filters)
- [ ] `GET /ideas/{id}` - Get idea with all stages
- [ ] `POST /ideas/{id}/process` - Start/continue processing
- [ ] `POST /ideas/{id}/decide` - CEO makes decision
- [ ] `GET /ideas/history` - Ideas history log

#### 7.5 Frontend Ideas Battlefield
- [ ] Idea submission form
- [ ] Ideas list view
- [ ] Battlefield detail page:
  - Display all 7 persona analyses
  - Visual pipeline progress
  - Expandable stage details
  - Final verdict highlight
- [ ] CEO decision UI (approve/reject/shelve)
- [ ] Ideas history log page

#### 7.6 Real-time Updates
- [ ] Socket events for stage completion
- [ ] Live progress updates on battlefield page
- [ ] Notification on completion

#### 7.7 Idea-to-Project Flow
- [ ] On approval, prompt to create project
- [ ] AI suggests project owner
- [ ] Pre-fill project from idea details
- [ ] Link created project to original idea

### Deliverables
- Full Ideas Battlefield working
- All 7 AI personalities analyzing ideas
- Real-time progress updates
- CEO can approve/reject/shelve
- Approved ideas can become projects

---

## Milestone 8: Polish & Deploy

**Goal:** Testing, optimization, and production deployment.

### Tasks

#### 8.1 Testing
- [ ] Backend unit tests (pytest)
  - Auth module tests
  - Project/task service tests
  - Ideas pipeline tests
- [ ] Frontend component tests (Vitest)
- [ ] API integration tests
- [ ] End-to-end tests (Playwright)

#### 8.2 Error Handling & Edge Cases
- [ ] Global error boundary (frontend)
- [ ] API error handling standardization
- [ ] Loading states throughout
- [ ] Empty states for all lists
- [ ] Form validation messages
- [ ] Network error handling

#### 8.3 Performance Optimization
- [ ] API response pagination
- [ ] React Query cache optimization
- [ ] Bundle size analysis
- [ ] Lazy loading for routes
- [ ] Image optimization
- [ ] Database query optimization

#### 8.4 Security Audit
- [ ] Input validation review
- [ ] SQL injection testing
- [ ] XSS testing
- [ ] CORS configuration review
- [ ] Rate limiting implementation
- [ ] Security headers

#### 8.5 Production Setup
- [ ] Create production Docker compose
- [ ] Set up VPS (Hetzner/DigitalOcean)
- [ ] Configure Nginx
- [ ] Set up SSL (Let's Encrypt)
- [ ] Configure environment variables
- [ ] Database backup strategy
- [ ] Logging setup (structured logs)
- [ ] Monitoring setup (optional: uptime checks)

#### 8.6 Documentation
- [ ] API documentation (auto-generated from FastAPI)
- [ ] Environment setup guide
- [ ] Deployment guide
- [ ] User quick-start guide

### Deliverables
- Test coverage adequate for confidence
- Production deployment working
- SSL configured
- Monitoring in place
- Documentation complete

---

## Development Guidelines

### Git Workflow
- `main` - Production-ready code
- `develop` - Integration branch
- `feature/*` - Feature branches
- `fix/*` - Bug fix branches

### Commit Convention
```
type(scope): description

feat(auth): add JWT refresh token rotation
fix(tasks): resolve drag-drop position bug
docs(readme): update setup instructions
```

### Code Review
- All features require PR review
- CI must pass before merge
- Keep PRs focused and reasonably sized

### Definition of Done
- [ ] Feature implemented as specified
- [ ] Unit tests written and passing
- [ ] No TypeScript/lint errors
- [ ] Works on all target browsers
- [ ] Code reviewed and approved
- [ ] Documentation updated if needed

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| AI API costs during dev | Use mocked responses, test with small inputs |
| Multi-tenancy complexity | Thoroughly test tenant isolation early |
| Socket.io scaling | Start with single server, plan for Redis adapter |
| Complex state management | Keep stores focused, use React Query for server state |

---

## Getting Started

Once this plan is approved, we'll begin with **Milestone 1: Project Setup**. This establishes the foundation that all other work builds upon.

The first implementation step is:
1. Create the monorepo structure
2. Initialize both apps
3. Set up Docker environment
4. Verify everything runs locally

Ready to proceed?
