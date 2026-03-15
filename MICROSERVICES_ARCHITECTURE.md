# ProjectFlow - Microservices Architecture

**Version:** 1.0
**Date:** February 2026
**Architecture Style:** Domain-driven Microservices

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Service Decomposition](#2-service-decomposition)
3. [Service Specifications](#3-service-specifications)
4. [Communication Patterns](#4-communication-patterns)
5. [Data Architecture](#5-data-architecture)
6. [Shared Libraries](#6-shared-libraries)
7. [Project Structure](#7-project-structure)
8. [Infrastructure](#8-infrastructure)
9. [Development Workflow](#9-development-workflow)

---

## 1. Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND                                        │
│                         React + TypeScript                                   │
│   ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│   │  Auth   │ │Projects │ │  Chat   │ │ Ideas   │ │ Finance │   ...        │
│   │ Module  │ │ Module  │ │ Module  │ │ Module  │ │ Module  │              │
│   └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘              │
└────────┼───────────┼───────────┼───────────┼───────────┼────────────────────┘
         │           │           │           │           │
         │  Direct HTTP calls to respective services     │
         │           │           │           │           │
         ▼           ▼           ▼           ▼           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           MICROSERVICES LAYER                                │
│                                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │    AUTH      │  │   PROJECTS   │  │    CHAT      │  │    IDEAS     │    │
│  │   SERVICE    │  │   SERVICE    │  │   SERVICE    │  │   SERVICE    │    │
│  │  :8001       │  │  :8002       │  │  :8003       │  │  :8004       │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘    │
│         │                 │                 │                 │             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   FINANCE    │  │  DOCUMENTS   │  │NOTIFICATIONS │  │   GATEWAY    │    │
│  │   SERVICE    │  │   SERVICE    │  │   SERVICE    │  │  (Optional)  │    │
│  │  :8005       │  │  :8006       │  │  :8007       │  │  :8000       │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────────────┘    │
│         │                 │                 │                               │
└─────────┼─────────────────┼─────────────────┼───────────────────────────────┘
          │                 │                 │
          │    ┌────────────┴────────────┐    │
          │    │                         │    │
          ▼    ▼                         ▼    ▼
    ┌───────────────┐             ┌───────────────┐
    │   PostgreSQL  │             │     Redis     │
    │   (Shared DB) │             │  (Pub/Sub +   │
    │               │             │   Caching)    │
    └───────────────┘             └───────────────┘
```

### Design Principles

1. **Service Independence**: Each service can be deployed, scaled, and maintained independently
2. **Failure Isolation**: One service failing doesn't bring down others
3. **Domain Ownership**: Each service owns its domain logic and data
4. **Shared Infrastructure**: Common database and message broker reduce complexity
5. **Consistent Patterns**: All services follow the same structure and conventions

---

## 2. Service Decomposition

### Services Overview

| Service | Port | Responsibility | Tables Owned |
|---------|------|----------------|--------------|
| **auth-service** | 8001 | Authentication, user management, tenants | global_users, user_tenants, refresh_tokens, tenants |
| **projects-service** | 8002 | Projects, tasks, milestones, clients | projects, tasks, milestones, clients, project_members, task_comments |
| **chat-service** | 8003 | Real-time messaging, channels | chat_channels, chat_messages, chat_channel_members, chat_attachments |
| **ideas-service** | 8004 | Ideas Battlefield, AI pipeline | ideas, idea_stages, idea_comments, battlefield_config |
| **finance-service** | 8005 | Invoicing, expenses, payments | invoices, invoice_items, expenses, payments, compensation |
| **documents-service** | 8006 | Document management, SOPs, files | documents, document_versions, folders, document_files |
| **notifications-service** | 8007 | Notifications, announcements, audit | notifications, audit_logs, company_announcements, activity_logs |

### Service Dependencies Matrix

```
                  ┌───────┬───────┬───────┬───────┬───────┬───────┬───────┐
                  │ Auth  │Project│ Chat  │ Ideas │Finance│ Docs  │Notif. │
┌─────────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
│ auth-service    │   -   │       │       │       │       │       │       │
├─────────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
│ projects-service│   ●   │   -   │   ○   │       │       │       │   ○   │
├─────────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
│ chat-service    │   ●   │   ○   │   -   │       │       │       │   ○   │
├─────────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
│ ideas-service   │   ●   │   ○   │       │   -   │       │       │   ○   │
├─────────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
│ finance-service │   ●   │   ○   │       │       │   -   │       │   ○   │
├─────────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
│ documents-serv. │   ●   │   ○   │       │       │       │   -   │   ○   │
├─────────────────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
│ notifications   │   ●   │       │       │       │       │       │   -   │
└─────────────────┴───────┴───────┴───────┴───────┴───────┴───────┴───────┘

● = Required dependency (sync REST call)
○ = Optional/event-based dependency (async via Redis)
```

---

## 3. Service Specifications

### 3.1 Auth Service (auth-service)

**Responsibility**: User authentication, authorization, tenant management

**Endpoints**:
```
POST   /api/v1/auth/register          # Register user + create company
POST   /api/v1/auth/login             # Login, get tokens
POST   /api/v1/auth/refresh           # Refresh access token
POST   /api/v1/auth/logout            # Invalidate refresh token
POST   /api/v1/auth/forgot-password   # Request password reset
POST   /api/v1/auth/reset-password    # Reset password with token
GET    /api/v1/auth/verify-email      # Verify email address

GET    /api/v1/users/me               # Get current user profile
PUT    /api/v1/users/me               # Update profile
GET    /api/v1/users                  # List tenant users
GET    /api/v1/users/{id}             # Get user by ID
POST   /api/v1/users/invite           # Invite user to tenant
DELETE /api/v1/users/{id}             # Deactivate user

GET    /api/v1/tenants/current        # Get current tenant info
PUT    /api/v1/tenants/current        # Update tenant settings
GET    /api/v1/tenants/current/members # List tenant members

# Internal endpoints (service-to-service)
GET    /internal/users/{id}           # Get user (for other services)
POST   /internal/validate-token       # Validate JWT token
GET    /internal/users/bulk           # Get multiple users by IDs
```

**Events Published**:
- `user.created` - New user registered
- `user.updated` - User profile updated
- `user.deactivated` - User deactivated
- `tenant.created` - New tenant created
- `user.invited` - User invited to tenant

**Events Subscribed**: None (source of truth for users)

---

### 3.2 Projects Service (projects-service)

**Responsibility**: Project management, tasks, milestones, team allocation

**Endpoints**:
```
# Projects
GET    /api/v1/projects               # List projects (with filters)
POST   /api/v1/projects               # Create project
GET    /api/v1/projects/{id}          # Get project details
PUT    /api/v1/projects/{id}          # Update project
DELETE /api/v1/projects/{id}          # Archive project
GET    /api/v1/projects/{id}/members  # Get project members
POST   /api/v1/projects/{id}/members  # Add member to project
DELETE /api/v1/projects/{id}/members/{user_id}  # Remove member

# Tasks
GET    /api/v1/tasks                  # List tasks (with filters)
POST   /api/v1/tasks                  # Create task
GET    /api/v1/tasks/{id}             # Get task details
PUT    /api/v1/tasks/{id}             # Update task
DELETE /api/v1/tasks/{id}             # Delete task
PATCH  /api/v1/tasks/{id}/status      # Update task status
PATCH  /api/v1/tasks/{id}/assign      # Assign task
GET    /api/v1/tasks/{id}/comments    # Get task comments
POST   /api/v1/tasks/{id}/comments    # Add comment

# Milestones
GET    /api/v1/projects/{id}/milestones     # List milestones
POST   /api/v1/projects/{id}/milestones     # Create milestone
PUT    /api/v1/milestones/{id}              # Update milestone
DELETE /api/v1/milestones/{id}              # Delete milestone

# Clients
GET    /api/v1/clients                # List clients
POST   /api/v1/clients                # Create client
GET    /api/v1/clients/{id}           # Get client
PUT    /api/v1/clients/{id}           # Update client
DELETE /api/v1/clients/{id}           # Archive client

# Time tracking
GET    /api/v1/time-entries           # List time entries
POST   /api/v1/time-entries           # Log time
PUT    /api/v1/time-entries/{id}      # Update entry
DELETE /api/v1/time-entries/{id}      # Delete entry

# Workspace (personal dashboard)
GET    /api/v1/workspace/dashboard    # Dashboard data
GET    /api/v1/workspace/my-tasks     # Tasks assigned to me
GET    /api/v1/workspace/calendar     # Calendar events

# Internal
GET    /internal/projects/{id}        # Get project (for other services)
GET    /internal/tasks/{id}           # Get task (for other services)
```

**Events Published**:
- `project.created` - New project created (triggers chat channel creation)
- `project.updated` - Project updated
- `project.archived` - Project archived
- `project.member_added` - Member added to project
- `project.member_removed` - Member removed
- `task.created` - New task created
- `task.updated` - Task updated
- `task.assigned` - Task assigned to user
- `task.completed` - Task marked complete
- `task.overdue` - Task past due date
- `milestone.completed` - Milestone achieved

**Events Subscribed**:
- `idea.approved` - Create project from approved idea
- `user.deactivated` - Handle user removal from projects

---

### 3.3 Chat Service (chat-service)

**Responsibility**: Real-time messaging, channels, WebSocket handling

**Endpoints**:
```
# REST API
GET    /api/v1/channels               # List user's channels
POST   /api/v1/channels               # Create DM/group channel
GET    /api/v1/channels/{id}          # Get channel details
PUT    /api/v1/channels/{id}          # Update channel
DELETE /api/v1/channels/{id}          # Archive channel
GET    /api/v1/channels/{id}/members  # Get channel members
POST   /api/v1/channels/{id}/members  # Add member
DELETE /api/v1/channels/{id}/members/{user_id}  # Remove member
GET    /api/v1/channels/{id}/messages # Get messages (paginated)
POST   /api/v1/channels/{id}/messages # Send message (REST fallback)
PUT    /api/v1/messages/{id}          # Edit message
DELETE /api/v1/messages/{id}          # Delete message

# WebSocket events (Socket.io)
# Client -> Server
send_message      # Send new message
typing            # Typing indicator
mark_read         # Mark messages as read
join_channel      # Join channel room
leave_channel     # Leave channel room

# Server -> Client
new_message       # New message received
message_updated   # Message edited
message_deleted   # Message deleted
user_typing       # Someone is typing
user_joined       # User joined channel
user_left         # User left channel
channel_created   # New channel available
```

**Events Published**:
- `chat.message_sent` - Message sent (for notifications)
- `chat.user_mentioned` - User mentioned in message

**Events Subscribed**:
- `project.created` - Create project channel automatically
- `project.member_added` - Add user to project channel
- `project.member_removed` - Remove user from project channel
- `user.deactivated` - Remove from all channels

---

### 3.4 Ideas Service (ideas-service)

**Responsibility**: Ideas Battlefield, AI pipeline processing

**Endpoints**:
```
GET    /api/v1/ideas                  # List ideas (with filters)
POST   /api/v1/ideas                  # Submit new idea
GET    /api/v1/ideas/{id}             # Get idea with all stages
PUT    /api/v1/ideas/{id}             # Update idea (before processing)
DELETE /api/v1/ideas/{id}             # Delete idea (draft only)
POST   /api/v1/ideas/{id}/process     # Start/continue processing
POST   /api/v1/ideas/{id}/decide      # CEO decision (approve/reject/shelve)
POST   /api/v1/ideas/{id}/reprocess   # Rerun through pipeline
GET    /api/v1/ideas/{id}/comments    # Get comments
POST   /api/v1/ideas/{id}/comments    # Add comment
GET    /api/v1/ideas/history          # Ideas history log

# Battlefield configuration
GET    /api/v1/battlefield/config     # Get pipeline config
PUT    /api/v1/battlefield/config     # Update pipeline config
GET    /api/v1/battlefield/personas   # List available personas
POST   /api/v1/battlefield/personas   # Create custom persona

# AI provider management
GET    /api/v1/ai/providers           # List configured providers
PUT    /api/v1/ai/providers/{id}      # Update provider settings
POST   /api/v1/ai/test                # Test AI connection
```

**Events Published**:
- `idea.submitted` - New idea submitted
- `idea.stage_completed` - Pipeline stage finished (for real-time UI)
- `idea.processing_completed` - All stages done
- `idea.approved` - CEO approved idea (triggers project creation)
- `idea.rejected` - CEO rejected idea
- `idea.shelved` - CEO shelved idea

**Events Subscribed**:
- `project.created` - Link created project to idea

---

### 3.5 Finance Service (finance-service)

**Responsibility**: Invoicing, expenses, payments, compensation

**Endpoints**:
```
# Invoices
GET    /api/v1/invoices               # List invoices
POST   /api/v1/invoices               # Create invoice
GET    /api/v1/invoices/{id}          # Get invoice
PUT    /api/v1/invoices/{id}          # Update invoice
DELETE /api/v1/invoices/{id}          # Cancel invoice
POST   /api/v1/invoices/{id}/send     # Send invoice to client
POST   /api/v1/invoices/{id}/record-payment  # Record payment
GET    /api/v1/invoices/{id}/pdf      # Generate PDF

# Expenses
GET    /api/v1/expenses               # List expenses
POST   /api/v1/expenses               # Submit expense
GET    /api/v1/expenses/{id}          # Get expense
PUT    /api/v1/expenses/{id}          # Update expense
POST   /api/v1/expenses/{id}/approve  # Approve expense
POST   /api/v1/expenses/{id}/reject   # Reject expense

# Payments
GET    /api/v1/payments               # List payments
POST   /api/v1/payments               # Record payment
GET    /api/v1/payments/{id}          # Get payment details

# Compensation
GET    /api/v1/compensation           # List compensation records
POST   /api/v1/compensation           # Add compensation
PUT    /api/v1/compensation/{id}      # Update compensation
GET    /api/v1/compensation/user/{id} # Get user's compensation

# Reports
GET    /api/v1/finance/dashboard      # Financial dashboard data
GET    /api/v1/finance/reports/income # Income report
GET    /api/v1/finance/reports/expenses # Expense report
GET    /api/v1/finance/reports/cashflow # Cash flow report
```

**Events Published**:
- `invoice.created` - Invoice created
- `invoice.sent` - Invoice sent to client
- `invoice.paid` - Invoice fully paid
- `invoice.overdue` - Invoice past due
- `expense.submitted` - Expense submitted for approval
- `expense.approved` - Expense approved
- `expense.rejected` - Expense rejected

**Events Subscribed**:
- `project.completed` - Trigger final invoice if needed
- `time_entry.created` - For billable time tracking

---

### 3.6 Documents Service (documents-service)

**Responsibility**: Document management, SOPs, AI document generation

**Endpoints**:
```
# Folders
GET    /api/v1/folders                # List folders
POST   /api/v1/folders                # Create folder
PUT    /api/v1/folders/{id}           # Update folder
DELETE /api/v1/folders/{id}           # Delete folder
GET    /api/v1/folders/{id}/contents  # Get folder contents

# Documents
GET    /api/v1/documents              # List documents
POST   /api/v1/documents              # Create document
GET    /api/v1/documents/{id}         # Get document
PUT    /api/v1/documents/{id}         # Update document
DELETE /api/v1/documents/{id}         # Archive document
GET    /api/v1/documents/{id}/versions # Get version history
POST   /api/v1/documents/{id}/publish # Publish document
POST   /api/v1/documents/{id}/duplicate # Duplicate document

# AI Document Generation
POST   /api/v1/documents/generate     # Generate document with AI
POST   /api/v1/documents/generate/sop # Generate SOP
POST   /api/v1/documents/generate/policy # Generate policy
GET    /api/v1/documents/templates    # List templates

# Files
POST   /api/v1/files/upload           # Upload file
GET    /api/v1/files/{id}             # Get file info
DELETE /api/v1/files/{id}             # Delete file
GET    /api/v1/files/{id}/download    # Download file
```

**Events Published**:
- `document.created` - Document created
- `document.published` - Document published
- `document.updated` - Document updated
- `sop.generated` - AI-generated SOP ready

**Events Subscribed**:
- `project.created` - Generate project brief template
- `idea.approved` - Generate project documentation

---

### 3.7 Notifications Service (notifications-service)

**Responsibility**: Notifications, audit logs, announcements, activity tracking

**Endpoints**:
```
# Notifications
GET    /api/v1/notifications          # List notifications
GET    /api/v1/notifications/unread-count  # Get unread count
POST   /api/v1/notifications/{id}/read     # Mark as read
POST   /api/v1/notifications/read-all      # Mark all as read
DELETE /api/v1/notifications/{id}          # Delete notification

# Notification preferences
GET    /api/v1/notifications/preferences   # Get preferences
PUT    /api/v1/notifications/preferences   # Update preferences

# Announcements
GET    /api/v1/announcements          # List announcements
POST   /api/v1/announcements          # Create announcement (CEO/admin)
PUT    /api/v1/announcements/{id}     # Update announcement
DELETE /api/v1/announcements/{id}     # Delete announcement
POST   /api/v1/announcements/{id}/publish  # Publish announcement

# Audit logs (admin only)
GET    /api/v1/audit-logs             # List audit logs
GET    /api/v1/audit-logs/export      # Export audit logs

# Activity
GET    /api/v1/activity               # Activity feed
GET    /api/v1/activity/user/{id}     # User's activity

# WebSocket (for real-time notifications)
# Server -> Client
notification       # New notification
announcement       # New company announcement
```

**Events Published**:
- `notification.sent` - Notification sent to user

**Events Subscribed**:
- `task.assigned` - Create notification
- `task.overdue` - Create notification
- `project.member_added` - Create notification
- `chat.user_mentioned` - Create notification
- `expense.submitted` - Create notification for approver
- `expense.approved` / `expense.rejected` - Create notification
- `invoice.paid` - Create notification
- `idea.processing_completed` - Create notification
- `idea.approved` / `idea.rejected` - Create notification
- `*` (all events) - Log to audit trail

---

## 4. Communication Patterns

### 4.1 Synchronous Communication (REST)

Used for:
- User validation (all services → auth-service)
- Data queries that need immediate response
- Operations that require transactional consistency

**Example: Auth validation in every request**
```python
# In projects-service, validating user
async def get_current_user(token: str) -> User:
    response = await http_client.post(
        f"{AUTH_SERVICE_URL}/internal/validate-token",
        json={"token": token}
    )
    return User(**response.json())
```

### 4.2 Asynchronous Communication (Redis Pub/Sub)

Used for:
- Event notifications between services
- Non-critical updates
- Triggering side effects

**Event Message Format**:
```json
{
  "event_type": "task.assigned",
  "event_id": "uuid",
  "timestamp": "2026-02-15T10:30:00Z",
  "tenant_id": "uuid",
  "payload": {
    "task_id": "uuid",
    "assignee_id": "uuid",
    "assigned_by": "uuid",
    "project_id": "uuid"
  },
  "metadata": {
    "source_service": "projects-service",
    "correlation_id": "uuid"
  }
}
```

**Redis Channel Structure**:
```
projectflow:events                    # Main event channel
projectflow:events:{tenant_id}        # Tenant-specific events
projectflow:notifications:{user_id}   # User notification channel
```

### 4.3 Event Flow Example

**Scenario: User creates a project**

```
┌─────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend  │────►│ projects-service │────►│   PostgreSQL    │
└─────────────┘     └────────┬────────┘     └─────────────────┘
                             │
                             │ publish: project.created
                             ▼
                    ┌─────────────────┐
                    │      Redis      │
                    │    (Pub/Sub)    │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  chat-service   │ │notifications-svc│ │documents-service│
│                 │ │                 │ │                 │
│ Creates project │ │ Creates notif   │ │ Generates brief │
│ chat channel    │ │ for team        │ │ template        │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

---

## 5. Data Architecture

### 5.1 Database Schema Ownership

```
PostgreSQL Database: projectflow
│
├── public (shared)
│   ├── tenants              → auth-service
│   ├── global_users         → auth-service
│   ├── user_tenants         → auth-service
│   └── refresh_tokens       → auth-service
│
└── tenant_{id} (per-tenant)
    │
    ├── users                → auth-service (manages)
    ├── clients              → projects-service
    ├── projects             → projects-service
    ├── project_members      → projects-service
    ├── tasks                → projects-service
    ├── task_comments        → projects-service
    ├── milestones           → projects-service
    ├── time_entries         → projects-service
    │
    ├── chat_channels        → chat-service
    ├── chat_channel_members → chat-service
    ├── chat_messages        → chat-service
    ├── chat_attachments     → chat-service
    │
    ├── ideas                → ideas-service
    ├── idea_stages          → ideas-service
    ├── idea_comments        → ideas-service
    ├── battlefield_config   → ideas-service
    │
    ├── invoices             → finance-service
    ├── invoice_items        → finance-service
    ├── expenses             → finance-service
    ├── payments             → finance-service
    ├── compensation         → finance-service
    │
    ├── folders              → documents-service
    ├── documents            → documents-service
    ├── document_versions    → documents-service
    ├── document_files       → documents-service
    │
    ├── notifications        → notifications-service
    ├── notification_prefs   → notifications-service
    ├── audit_logs           → notifications-service
    ├── activity_logs        → notifications-service
    ├── company_announcements→ notifications-service
    └── company_settings     → notifications-service
```

### 5.2 Cross-Service Data Access Rules

1. **Own Tables**: Full CRUD access
2. **Read Others**: Via internal API calls only
3. **No Direct Cross-Service DB Access**: Never query another service's tables directly
4. **Denormalization Allowed**: Cache frequently needed data (e.g., user names)

---

## 6. Shared Libraries

### 6.1 Shared Python Package Structure

```
packages/
└── projectflow-common/
    ├── pyproject.toml
    └── src/
        └── projectflow_common/
            ├── __init__.py
            ├── auth/
            │   ├── __init__.py
            │   ├── jwt.py           # JWT utilities
            │   ├── dependencies.py  # FastAPI auth dependencies
            │   └── permissions.py   # Role/permission checks
            ├── database/
            │   ├── __init__.py
            │   ├── base.py          # Base model
            │   ├── session.py       # Session management
            │   └── tenant.py        # Multi-tenancy helpers
            ├── events/
            │   ├── __init__.py
            │   ├── publisher.py     # Event publishing
            │   ├── subscriber.py    # Event subscription
            │   └── schemas.py       # Event schemas
            ├── http/
            │   ├── __init__.py
            │   ├── client.py        # HTTP client for service calls
            │   └── exceptions.py    # HTTP exceptions
            ├── schemas/
            │   ├── __init__.py
            │   ├── base.py          # Base Pydantic schemas
            │   └── pagination.py    # Pagination schemas
            └── utils/
                ├── __init__.py
                ├── config.py        # Settings loader
                └── logging.py       # Structured logging
```

### 6.2 Common Patterns

**Auth Dependency (used by all services)**:
```python
# packages/projectflow-common/src/projectflow_common/auth/dependencies.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer

security = HTTPBearer()

async def get_current_user(
    credentials = Depends(security),
    auth_client: AuthClient = Depends(get_auth_client)
) -> User:
    token = credentials.credentials
    user = await auth_client.validate_token(token)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED)
    return user

async def get_current_tenant(user: User = Depends(get_current_user)) -> str:
    return user.tenant_schema
```

**Event Publisher**:
```python
# packages/projectflow-common/src/projectflow_common/events/publisher.py
import redis.asyncio as redis
import json
from datetime import datetime
from uuid import uuid4

class EventPublisher:
    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client

    async def publish(self, event_type: str, payload: dict, tenant_id: str):
        event = {
            "event_type": event_type,
            "event_id": str(uuid4()),
            "timestamp": datetime.utcnow().isoformat(),
            "tenant_id": tenant_id,
            "payload": payload,
        }
        await self.redis.publish("projectflow:events", json.dumps(event))
        await self.redis.publish(f"projectflow:events:{tenant_id}", json.dumps(event))
```

---

## 7. Project Structure

### 7.1 Monorepo Layout

```
projectflow/
├── apps/
│   ├── web/                          # React frontend
│   │   ├── src/
│   │   ├── package.json
│   │   └── ...
│   │
│   └── services/                     # Backend microservices
│       ├── auth/
│       │   ├── src/
│       │   │   ├── app/
│       │   │   │   ├── main.py
│       │   │   │   ├── config.py
│       │   │   │   └── dependencies.py
│       │   │   ├── api/
│       │   │   │   ├── v1/
│       │   │   │   │   ├── auth.py
│       │   │   │   │   ├── users.py
│       │   │   │   │   └── tenants.py
│       │   │   │   └── internal/
│       │   │   │       └── users.py
│       │   │   ├── models/
│       │   │   ├── schemas/
│       │   │   ├── services/
│       │   │   └── repositories/
│       │   ├── alembic/
│       │   ├── tests/
│       │   ├── Dockerfile
│       │   ├── pyproject.toml
│       │   └── requirements.txt
│       │
│       ├── projects/
│       │   ├── src/
│       │   │   ├── app/
│       │   │   ├── api/
│       │   │   ├── models/
│       │   │   ├── schemas/
│       │   │   ├── services/
│       │   │   └── events/          # Event handlers
│       │   ├── alembic/
│       │   ├── tests/
│       │   ├── Dockerfile
│       │   └── pyproject.toml
│       │
│       ├── chat/
│       │   ├── src/
│       │   │   ├── app/
│       │   │   ├── api/
│       │   │   ├── websocket/       # Socket.io handlers
│       │   │   ├── models/
│       │   │   ├── schemas/
│       │   │   ├── services/
│       │   │   └── events/
│       │   ├── Dockerfile
│       │   └── pyproject.toml
│       │
│       ├── ideas/
│       │   ├── src/
│       │   │   ├── app/
│       │   │   ├── api/
│       │   │   ├── ai/              # AI/LangChain integration
│       │   │   │   ├── personas/
│       │   │   │   ├── pipeline.py
│       │   │   │   └── providers.py
│       │   │   ├── models/
│       │   │   ├── schemas/
│       │   │   ├── services/
│       │   │   └── events/
│       │   ├── Dockerfile
│       │   └── pyproject.toml
│       │
│       ├── finance/
│       │   ├── src/
│       │   │   ├── app/
│       │   │   ├── api/
│       │   │   ├── models/
│       │   │   ├── schemas/
│       │   │   ├── services/
│       │   │   └── events/
│       │   ├── Dockerfile
│       │   └── pyproject.toml
│       │
│       ├── documents/
│       │   ├── src/
│       │   │   ├── app/
│       │   │   ├── api/
│       │   │   ├── ai/              # AI doc generation
│       │   │   ├── models/
│       │   │   ├── schemas/
│       │   │   ├── services/
│       │   │   └── events/
│       │   ├── Dockerfile
│       │   └── pyproject.toml
│       │
│       └── notifications/
│           ├── src/
│           │   ├── app/
│           │   ├── api/
│           │   ├── websocket/       # Real-time notifications
│           │   ├── models/
│           │   ├── schemas/
│           │   ├── services/
│           │   └── events/          # Subscribes to all events
│           ├── Dockerfile
│           └── pyproject.toml
│
├── packages/
│   ├── projectflow-common/           # Shared Python package
│   │   ├── src/
│   │   └── pyproject.toml
│   │
│   └── shared-types/                 # Shared TypeScript types
│       ├── src/
│       └── package.json
│
├── docker/
│   ├── docker-compose.yml            # Local development
│   ├── docker-compose.prod.yml       # Production
│   └── nginx.conf
│
├── scripts/
│   ├── setup.sh
│   ├── start-dev.sh
│   └── migrate-all.sh
│
├── .env.example
├── pnpm-workspace.yaml
└── README.md
```

---

## 8. Infrastructure

### 8.1 Docker Compose (Development)

```yaml
# docker/docker-compose.yml
version: '3.8'

services:
  # ============ Infrastructure ============
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: projectflow
      POSTGRES_PASSWORD: projectflow_dev
      POSTGRES_DB: projectflow
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U projectflow"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

  # ============ Services ============
  auth-service:
    build:
      context: ../apps/services/auth
      dockerfile: Dockerfile
    ports:
      - "8001:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://projectflow:projectflow_dev@postgres:5432/projectflow
      - REDIS_URL=redis://redis:6379
      - SECRET_KEY=${SECRET_KEY}
      - SERVICE_NAME=auth-service
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ../apps/services/auth/src:/app/src

  projects-service:
    build:
      context: ../apps/services/projects
      dockerfile: Dockerfile
    ports:
      - "8002:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://projectflow:projectflow_dev@postgres:5432/projectflow
      - REDIS_URL=redis://redis:6379
      - AUTH_SERVICE_URL=http://auth-service:8000
      - SERVICE_NAME=projects-service
    depends_on:
      - postgres
      - redis
      - auth-service
    volumes:
      - ../apps/services/projects/src:/app/src

  chat-service:
    build:
      context: ../apps/services/chat
      dockerfile: Dockerfile
    ports:
      - "8003:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://projectflow:projectflow_dev@postgres:5432/projectflow
      - REDIS_URL=redis://redis:6379
      - AUTH_SERVICE_URL=http://auth-service:8000
      - SERVICE_NAME=chat-service
    depends_on:
      - postgres
      - redis
      - auth-service
    volumes:
      - ../apps/services/chat/src:/app/src

  ideas-service:
    build:
      context: ../apps/services/ideas
      dockerfile: Dockerfile
    ports:
      - "8004:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://projectflow:projectflow_dev@postgres:5432/projectflow
      - REDIS_URL=redis://redis:6379
      - AUTH_SERVICE_URL=http://auth-service:8000
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - SERVICE_NAME=ideas-service
    depends_on:
      - postgres
      - redis
      - auth-service
    volumes:
      - ../apps/services/ideas/src:/app/src

  finance-service:
    build:
      context: ../apps/services/finance
      dockerfile: Dockerfile
    ports:
      - "8005:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://projectflow:projectflow_dev@postgres:5432/projectflow
      - REDIS_URL=redis://redis:6379
      - AUTH_SERVICE_URL=http://auth-service:8000
      - SERVICE_NAME=finance-service
    depends_on:
      - postgres
      - redis
      - auth-service
    volumes:
      - ../apps/services/finance/src:/app/src

  documents-service:
    build:
      context: ../apps/services/documents
      dockerfile: Dockerfile
    ports:
      - "8006:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://projectflow:projectflow_dev@postgres:5432/projectflow
      - REDIS_URL=redis://redis:6379
      - AUTH_SERVICE_URL=http://auth-service:8000
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - SERVICE_NAME=documents-service
    depends_on:
      - postgres
      - redis
      - auth-service
    volumes:
      - ../apps/services/documents/src:/app/src

  notifications-service:
    build:
      context: ../apps/services/notifications
      dockerfile: Dockerfile
    ports:
      - "8007:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://projectflow:projectflow_dev@postgres:5432/projectflow
      - REDIS_URL=redis://redis:6379
      - AUTH_SERVICE_URL=http://auth-service:8000
      - SERVICE_NAME=notifications-service
    depends_on:
      - postgres
      - redis
      - auth-service
    volumes:
      - ../apps/services/notifications/src:/app/src

  # ============ Frontend ============
  web:
    build:
      context: ../apps/web
      dockerfile: Dockerfile.dev
    ports:
      - "5173:5173"
    environment:
      - VITE_AUTH_SERVICE_URL=http://localhost:8001
      - VITE_PROJECTS_SERVICE_URL=http://localhost:8002
      - VITE_CHAT_SERVICE_URL=http://localhost:8003
      - VITE_IDEAS_SERVICE_URL=http://localhost:8004
      - VITE_FINANCE_SERVICE_URL=http://localhost:8005
      - VITE_DOCUMENTS_SERVICE_URL=http://localhost:8006
      - VITE_NOTIFICATIONS_SERVICE_URL=http://localhost:8007
    volumes:
      - ../apps/web:/app
      - /app/node_modules

volumes:
  postgres_data:
  redis_data:
```

### 8.2 Service Ports Summary

| Service | Internal Port | External Port |
|---------|--------------|---------------|
| auth-service | 8000 | 8001 |
| projects-service | 8000 | 8002 |
| chat-service | 8000 | 8003 |
| ideas-service | 8000 | 8004 |
| finance-service | 8000 | 8005 |
| documents-service | 8000 | 8006 |
| notifications-service | 8000 | 8007 |
| web (frontend) | 5173 | 5173 |
| PostgreSQL | 5432 | 5432 |
| Redis | 6379 | 6379 |

---

## 9. Development Workflow

### 9.1 Starting Development

```bash
# 1. Clone and setup
git clone <repo>
cd projectflow

# 2. Install dependencies
pnpm install                           # Frontend deps
pip install -e packages/projectflow-common  # Shared package

# 3. Start infrastructure + services
docker-compose -f docker/docker-compose.yml up -d

# 4. Run migrations (all services)
./scripts/migrate-all.sh

# 5. Access services
# Frontend: http://localhost:5173
# Auth API: http://localhost:8001/docs
# Projects API: http://localhost:8002/docs
# ...
```

### 9.2 Adding a New Service

1. Create service directory under `apps/services/`
2. Copy template from existing service
3. Update `docker-compose.yml`
4. Add to migration script
5. Update frontend service URLs

### 9.3 Running Tests

```bash
# Run all service tests
./scripts/test-all.sh

# Run specific service tests
cd apps/services/auth && pytest

# Run frontend tests
cd apps/web && pnpm test
```

---

## Summary

This microservices architecture provides:

1. **7 Independent Services**: Each can be deployed and scaled separately
2. **Resilience**: Failure in one service doesn't affect others
3. **Clear Boundaries**: Domain-driven service decomposition
4. **Shared Infrastructure**: PostgreSQL + Redis reduce operational complexity
5. **Event-Driven**: Async communication via Redis Pub/Sub
6. **Consistent Patterns**: Shared libraries ensure uniformity

Ready to start scaffolding the services?
