# ProjectFlow - System Architecture Document

**Version:** 1.0
**Date:** February 2026
**Status:** Draft for Review

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Technology Stack](#2-technology-stack)
3. [Architecture Diagrams](#3-architecture-diagrams)
4. [Backend Architecture](#4-backend-architecture)
5. [Frontend Architecture](#5-frontend-architecture)
6. [Database Design](#6-database-design)
7. [AI System Architecture](#7-ai-system-architecture)
8. [Real-time Communication](#8-real-time-communication)
9. [Authentication & Authorization](#9-authentication--authorization)
10. [Multi-tenancy Strategy](#10-multi-tenancy-strategy)
11. [API Design](#11-api-design)
12. [Security Considerations](#12-security-considerations)
13. [Deployment Architecture](#13-deployment-architecture)

---

## 1. System Overview

ProjectFlow is an AI-powered virtual office platform designed for distributed teams. The MVP includes:

- **Project Hub**: Project/task management with Kanban boards, milestones, assignments
- **My Workspace**: Personalized dashboard for team members
- **Communication**: Real-time text chat (project channels, DMs, groups)
- **Ideas Battlefield**: AI-powered idea validation through 7 personality pipeline
- **Role-based Access**: CEO, CTO, Team Member, Contractor roles

### Core Principles

1. **Universal Accountability**: Every item must have an assigned owner
2. **AI-Driven Intelligence**: LangChain-based multi-provider AI layer
3. **Real-time First**: Socket.io for live updates and chat
4. **Multi-tenant**: Schema-per-tenant isolation in PostgreSQL

---

## 2. Technology Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18+ | UI framework |
| TypeScript | Type safety |
| Vite | Build tool & dev server |
| Zustand | Client state management |
| React Query (TanStack Query) | Server state & caching |
| Socket.io Client | Real-time communication |
| React Router v6 | Routing |
| Tailwind CSS | Styling |
| Shadcn/ui | UI component library |
| React Hook Form + Zod | Form handling & validation |

### Backend
| Technology | Purpose |
|------------|---------|
| Python 3.11+ | Runtime |
| FastAPI | Web framework |
| SQLAlchemy 2.0 | ORM |
| Alembic | Database migrations |
| Pydantic v2 | Data validation |
| python-socketio | Real-time server |
| LangChain | AI orchestration |
| Celery | Background tasks |
| Redis | Caching, pub/sub, task queue |

### Database
| Technology | Purpose |
|------------|---------|
| PostgreSQL 15+ | Primary database |
| Redis | Cache, sessions, real-time |

### Infrastructure
| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Docker Compose | Local development |
| Nginx | Reverse proxy |
| Hetzner/DigitalOcean | VPS hosting |

---

## 3. Architecture Diagrams

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              CLIENTS                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                  │
│  │   Web App    │  │  Mobile App  │  │  Desktop App │                  │
│  │   (React)    │  │   (Future)   │  │   (Future)   │                  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                  │
└─────────┼─────────────────┼─────────────────┼───────────────────────────┘
          │                 │                 │
          └────────────────┬┴─────────────────┘
                           │
                    ┌──────▼──────┐
                    │    Nginx    │
                    │   (Proxy)   │
                    └──────┬──────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
   ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐
   │   FastAPI   │  │  Socket.io  │  │   Static    │
   │   (REST)    │  │  (WS/Real)  │  │   Assets    │
   └──────┬──────┘  └──────┬──────┘  └─────────────┘
          │                │
          └───────┬────────┘
                  │
    ┌─────────────┼─────────────┐
    │             │             │
┌───▼───┐   ┌─────▼─────┐   ┌───▼───┐
│ Redis │   │ PostgreSQL │   │Celery │
│       │   │ (Schemas)  │   │Worker │
└───────┘   └───────────┘   └───┬───┘
                                │
                         ┌──────▼──────┐
                         │  LangChain  │
                         │ (AI Layer)  │
                         └──────┬──────┘
                                │
              ┌─────────────────┼─────────────────┐
              │                 │                 │
       ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐
       │   Claude    │   │   OpenAI   │   │   Other    │
       │     API     │   │    API     │   │  Providers │
       └─────────────┘   └────────────┘   └────────────┘
```

### Monorepo Structure

```
projectflow/
├── apps/
│   ├── web/                      # React frontend
│   │   ├── src/
│   │   │   ├── app/              # App configuration
│   │   │   ├── features/         # Feature modules
│   │   │   │   ├── auth/
│   │   │   │   ├── projects/
│   │   │   │   ├── workspace/
│   │   │   │   ├── chat/
│   │   │   │   ├── ideas-battlefield/
│   │   │   │   └── settings/
│   │   │   ├── shared/           # Shared components
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── lib/
│   │   │   │   └── types/
│   │   │   └── stores/           # Zustand stores
│   │   ├── public/
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   └── package.json
│   │
│   └── api/                      # FastAPI backend
│       ├── src/
│       │   ├── app/              # FastAPI app
│       │   │   ├── main.py
│       │   │   ├── config.py
│       │   │   └── dependencies.py
│       │   ├── modules/          # Feature modules
│       │   │   ├── auth/
│       │   │   ├── users/
│       │   │   ├── tenants/
│       │   │   ├── projects/
│       │   │   ├── tasks/
│       │   │   ├── chat/
│       │   │   ├── ideas/
│       │   │   └── ai/
│       │   ├── core/             # Core utilities
│       │   │   ├── database.py
│       │   │   ├── security.py
│       │   │   ├── exceptions.py
│       │   │   └── middleware.py
│       │   ├── models/           # SQLAlchemy models
│       │   ├── schemas/          # Pydantic schemas
│       │   └── services/         # Business logic
│       ├── alembic/              # Migrations
│       ├── tests/
│       ├── requirements.txt
│       └── pyproject.toml
│
├── packages/                     # Shared packages
│   └── shared-types/             # Shared TypeScript types
│       ├── src/
│       └── package.json
│
├── docker/
│   ├── Dockerfile.web
│   ├── Dockerfile.api
│   └── nginx.conf
│
├── docker-compose.yml
├── docker-compose.prod.yml
├── package.json                  # Workspace root
├── pnpm-workspace.yaml
└── README.md
```

---

## 4. Backend Architecture

### Module Structure

Each feature module follows a consistent structure:

```
modules/projects/
├── __init__.py
├── router.py          # FastAPI routes
├── schemas.py         # Pydantic request/response models
├── models.py          # SQLAlchemy models (if module-specific)
├── service.py         # Business logic
├── repository.py      # Database operations
├── dependencies.py    # Module-specific dependencies
└── exceptions.py      # Module-specific exceptions
```

### FastAPI Application Structure

```python
# apps/api/src/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from core.database import init_db
from core.middleware import TenantMiddleware
from modules.auth.router import router as auth_router
from modules.projects.router import router as projects_router
from modules.tasks.router import router as tasks_router
from modules.chat.router import router as chat_router
from modules.ideas.router import router as ideas_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    pass

app = FastAPI(
    title="ProjectFlow API",
    version="1.0.0",
    lifespan=lifespan
)

# Middleware
app.add_middleware(TenantMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth_router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(projects_router, prefix="/api/v1/projects", tags=["Projects"])
app.include_router(tasks_router, prefix="/api/v1/tasks", tags=["Tasks"])
app.include_router(chat_router, prefix="/api/v1/chat", tags=["Chat"])
app.include_router(ideas_router, prefix="/api/v1/ideas", tags=["Ideas"])
```

### Dependency Injection Pattern

```python
# core/dependencies.py
from typing import Annotated
from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_session
from core.security import get_current_user
from models.user import User

async def get_tenant_schema(request: Request) -> str:
    """Extract tenant schema from request context"""
    return request.state.tenant_schema

CurrentUser = Annotated[User, Depends(get_current_user)]
DbSession = Annotated[AsyncSession, Depends(get_session)]
TenantSchema = Annotated[str, Depends(get_tenant_schema)]
```

---

## 5. Frontend Architecture

### Feature Module Structure

```
features/projects/
├── api/                 # API calls
│   ├── queries.ts       # React Query queries
│   ├── mutations.ts     # React Query mutations
│   └── index.ts
├── components/          # Feature-specific components
│   ├── ProjectCard.tsx
│   ├── ProjectBoard.tsx
│   ├── TaskKanban.tsx
│   └── index.ts
├── hooks/               # Feature-specific hooks
│   ├── useProjects.ts
│   └── index.ts
├── pages/               # Route pages
│   ├── ProjectsPage.tsx
│   ├── ProjectDetailPage.tsx
│   └── index.ts
├── types/               # Feature-specific types
│   └── index.ts
└── index.ts             # Public exports
```

### State Management Strategy

```typescript
// stores/auth.store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, accessToken: token, isAuthenticated: true }),
      logout: () => set({ user: null, accessToken: null, isAuthenticated: false }),
    }),
    { name: 'auth-storage' }
  )
);
```

### React Query Configuration

```typescript
// shared/lib/query-client.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

### Socket.io Integration

```typescript
// shared/lib/socket.ts
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth.store';

class SocketService {
  private socket: Socket | null = null;

  connect() {
    const token = useAuthStore.getState().accessToken;

    this.socket = io(import.meta.env.VITE_WS_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    return this.socket;
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  emit(event: string, data: any) {
    this.socket?.emit(event, data);
  }

  on(event: string, callback: (data: any) => void) {
    this.socket?.on(event, callback);
  }
}

export const socketService = new SocketService();
```

---

## 6. Database Design

### Schema-per-Tenant Strategy

```sql
-- Public schema (shared across all tenants)
CREATE SCHEMA public;

-- Tenant-specific schemas
CREATE SCHEMA tenant_abc123;
CREATE SCHEMA tenant_def456;

-- Each tenant schema contains the same tables
-- Example: tenant_abc123.users, tenant_abc123.projects, etc.
```

### Core Tables (per tenant schema)

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'team_member',
    avatar_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    client_id UUID REFERENCES clients(id),
    owner_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'active',
    start_date DATE,
    due_date DATE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'todo',
    priority VARCHAR(20) DEFAULT 'medium',
    assignee_id UUID REFERENCES users(id),
    reporter_id UUID NOT NULL REFERENCES users(id),
    due_date DATE,
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    position INTEGER DEFAULT 0,
    parent_task_id UUID REFERENCES tasks(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project members (many-to-many)
CREATE TABLE project_members (
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member',
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (project_id, user_id)
);

-- Milestones
CREATE TABLE milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat channels
CREATE TABLE chat_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'project', 'direct', 'group'
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat channel members
CREATE TABLE chat_channel_members (
    channel_id UUID REFERENCES chat_channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    last_read_at TIMESTAMP WITH TIME ZONE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (channel_id, user_id)
);

-- Chat messages
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    message_type VARCHAR(50) DEFAULT 'text',
    reply_to_id UUID REFERENCES chat_messages(id),
    is_edited BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ideas (Ideas Battlefield)
CREATE TABLE ideas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    submitted_by UUID NOT NULL REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'submitted', -- submitted, in_pipeline, completed, approved, rejected, shelved
    current_stage INTEGER DEFAULT 0,
    final_verdict TEXT,
    ceo_decision VARCHAR(50),
    ceo_decision_reason TEXT,
    ceo_decided_by UUID REFERENCES users(id),
    ceo_decided_at TIMESTAMP WITH TIME ZONE,
    created_project_id UUID REFERENCES projects(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Idea pipeline stages (AI personality outputs)
CREATE TABLE idea_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    stage_number INTEGER NOT NULL,
    persona_name VARCHAR(100) NOT NULL,
    analysis TEXT NOT NULL,
    sentiment VARCHAR(50),
    key_points JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clients
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    company VARCHAR(255),
    industry VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Public Schema Tables (shared)

```sql
-- Tenants (companies)
CREATE TABLE public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    schema_name VARCHAR(100) UNIQUE NOT NULL,
    plan VARCHAR(50) DEFAULT 'free',
    settings JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User-Tenant mapping (users can belong to multiple tenants)
CREATE TABLE public.user_tenants (
    user_id UUID NOT NULL,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id),
    is_owner BOOLEAN DEFAULT false,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, tenant_id)
);
```

### Entity Relationship Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   tenants   │────<│user_tenants │>────│    users    │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
        ┌──────────────────┬───────────────────┼───────────────────┐
        │                  │                   │                   │
        ▼                  ▼                   ▼                   ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│   projects    │  │    ideas      │  │ chat_channels │  │   clients     │
└───────┬───────┘  └───────┬───────┘  └───────┬───────┘  └───────────────┘
        │                  │                   │
        ├──────────┐       │                   │
        │          │       │                   │
        ▼          ▼       ▼                   ▼
┌───────────┐ ┌─────────┐ ┌────────────┐ ┌──────────────┐
│   tasks   │ │milestones│ │idea_stages │ │chat_messages │
└───────────┘ └─────────┘ └────────────┘ └──────────────┘
```

---

## 7. AI System Architecture

### LangChain Integration

```python
# modules/ai/service.py
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from langchain_anthropic import ChatAnthropic
from langchain_openai import ChatOpenAI

class AIService:
    def __init__(self, provider: str = "anthropic"):
        self.llm = self._get_llm(provider)

    def _get_llm(self, provider: str):
        if provider == "anthropic":
            return ChatAnthropic(model="claude-3-5-sonnet-20241022")
        elif provider == "openai":
            return ChatOpenAI(model="gpt-4-turbo")
        raise ValueError(f"Unknown provider: {provider}")

    async def analyze_idea(self, idea: str, persona: str, context: str = "") -> dict:
        prompt = ChatPromptTemplate.from_messages([
            ("system", self._get_persona_prompt(persona)),
            ("human", "Analyze this idea:\n\n{idea}\n\nPrevious analysis context:\n{context}")
        ])

        chain = prompt | self.llm | JsonOutputParser()
        return await chain.ainvoke({"idea": idea, "context": context})

    def _get_persona_prompt(self, persona: str) -> str:
        personas = {
            "critic": """You are The Critic. Your role is to challenge and stress-test ideas.
                        Find weaknesses, potential failures, and problems. Be thorough but fair.
                        Output JSON: {"analysis": "...", "weaknesses": [...], "sentiment": "negative/neutral/positive"}""",

            "analyst": """You are The Analyst. Your role is to examine feasibility and data.
                         Analyze market fit, required resources, and potential ROI.
                         Output JSON: {"analysis": "...", "feasibility_score": 1-10, "key_metrics": [...]}""",

            "risk_assessor": """You are The Risk Assessor. Identify all potential risks.
                               Cover financial, operational, reputational, and technical risks.
                               Output JSON: {"analysis": "...", "risks": [...], "risk_level": "low/medium/high"}""",

            "optimist": """You are The Optimist. Find the potential and upside in the idea.
                          What's the best-case scenario? What opportunities exist?
                          Output JSON: {"analysis": "...", "opportunities": [...], "potential_score": 1-10}""",

            "devils_advocate": """You are The Devil's Advocate. Argue the opposite position.
                                 Why should we NOT pursue this idea?
                                 Output JSON: {"analysis": "...", "counter_arguments": [...]}""",

            "customer_lens": """You are The Customer Lens. Evaluate from the user perspective.
                               Would customers want this? What's the experience like?
                               Output JSON: {"analysis": "...", "customer_appeal": 1-10, "pain_points": [...]}""",

            "company_ai": """You are the Company AI - the final judge.
                            Synthesize all previous analyses and evaluate strategic alignment.
                            Provide a final verdict and recommendation.
                            Output JSON: {"verdict": "approve/reject/shelve", "reasoning": "...", "strategic_alignment": 1-10, "recommendation": "..."}"""
        }
        return personas.get(persona, personas["analyst"])
```

### Ideas Battlefield Pipeline

```python
# modules/ideas/service.py
from typing import List
from models.idea import Idea, IdeaStage
from modules.ai.service import AIService

class IdeasBattlefieldService:
    PIPELINE_STAGES = [
        ("critic", "The Critic"),
        ("analyst", "The Analyst"),
        ("risk_assessor", "The Risk Assessor"),
        ("optimist", "The Optimist"),
        ("devils_advocate", "The Devil's Advocate"),
        ("customer_lens", "The Customer Lens"),
        ("company_ai", "Company AI"),
    ]

    def __init__(self, ai_service: AIService):
        self.ai_service = ai_service

    async def process_idea(self, idea: Idea) -> List[IdeaStage]:
        """Process an idea through all AI personality stages"""
        stages = []
        accumulated_context = f"Original Idea: {idea.title}\n{idea.description}\n\n"

        for stage_num, (persona_key, persona_name) in enumerate(self.PIPELINE_STAGES):
            # Process through this persona
            result = await self.ai_service.analyze_idea(
                idea=idea.description,
                persona=persona_key,
                context=accumulated_context
            )

            # Create stage record
            stage = IdeaStage(
                idea_id=idea.id,
                stage_number=stage_num,
                persona_name=persona_name,
                analysis=result.get("analysis", ""),
                sentiment=result.get("sentiment"),
                key_points=result
            )
            stages.append(stage)

            # Accumulate context for next stage
            accumulated_context += f"\n--- {persona_name} Analysis ---\n{result.get('analysis', '')}\n"

            # Update idea status
            idea.current_stage = stage_num + 1

            if persona_key == "company_ai":
                idea.final_verdict = result.get("verdict")
                idea.status = "completed"

        return stages
```

---

## 8. Real-time Communication

### Socket.io Server Setup

```python
# modules/chat/socket.py
import socketio
from core.security import verify_token
from modules.chat.service import ChatService

sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins="*"
)

@sio.event
async def connect(sid, environ, auth):
    """Handle client connection"""
    token = auth.get('token')
    try:
        user = await verify_token(token)
        await sio.save_session(sid, {'user_id': str(user.id), 'tenant': user.tenant_schema})

        # Join user's personal room
        await sio.enter_room(sid, f"user:{user.id}")

        # Join all channel rooms user belongs to
        channels = await ChatService.get_user_channels(user.id)
        for channel in channels:
            await sio.enter_room(sid, f"channel:{channel.id}")

        return True
    except Exception:
        return False

@sio.event
async def disconnect(sid):
    """Handle client disconnection"""
    pass

@sio.event
async def send_message(sid, data):
    """Handle incoming chat message"""
    session = await sio.get_session(sid)
    user_id = session['user_id']

    message = await ChatService.create_message(
        channel_id=data['channel_id'],
        sender_id=user_id,
        content=data['content']
    )

    # Broadcast to all channel members
    await sio.emit(
        'new_message',
        message.to_dict(),
        room=f"channel:{data['channel_id']}"
    )

@sio.event
async def join_channel(sid, channel_id):
    """Join a chat channel room"""
    await sio.enter_room(sid, f"channel:{channel_id}")

@sio.event
async def typing(sid, data):
    """Broadcast typing indicator"""
    session = await sio.get_session(sid)
    await sio.emit(
        'user_typing',
        {'user_id': session['user_id'], 'channel_id': data['channel_id']},
        room=f"channel:{data['channel_id']}",
        skip_sid=sid
    )
```

### Event Types

| Event | Direction | Description |
|-------|-----------|-------------|
| `new_message` | Server → Client | New chat message |
| `send_message` | Client → Server | Send a message |
| `typing` | Bidirectional | Typing indicator |
| `task_updated` | Server → Client | Task status change |
| `project_updated` | Server → Client | Project update |
| `idea_stage_complete` | Server → Client | Idea Battlefield stage finished |
| `notification` | Server → Client | System notification |

---

## 9. Authentication & Authorization

### JWT Token Structure

```python
# core/security.py
from datetime import datetime, timedelta
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class TokenPayload(BaseModel):
    sub: str  # user_id
    tenant: str  # tenant schema
    role: str
    exp: datetime
    type: str  # "access" or "refresh"

def create_access_token(user_id: str, tenant: str, role: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=30)
    payload = {
        "sub": user_id,
        "tenant": tenant,
        "role": role,
        "exp": expire,
        "type": "access"
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")

def create_refresh_token(user_id: str) -> str:
    expire = datetime.utcnow() + timedelta(days=7)
    payload = {
        "sub": user_id,
        "exp": expire,
        "type": "refresh"
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")
```

### Role-Based Access Control

```python
# core/permissions.py
from enum import Enum
from functools import wraps
from fastapi import HTTPException, status

class Role(str, Enum):
    CEO = "ceo"
    CTO = "cto"
    OPS_MANAGER = "ops_manager"
    ACCOUNTANT = "accountant"
    TEAM_MEMBER = "team_member"
    CONTRACTOR = "contractor"

# Permission matrix
PERMISSIONS = {
    "manage_team": [Role.CEO, Role.OPS_MANAGER],
    "approve_ideas": [Role.CEO],
    "view_all_projects": [Role.CEO, Role.CTO],
    "create_project": [Role.CEO, Role.CTO, Role.OPS_MANAGER],
    "submit_ideas": [Role.CEO, Role.CTO, Role.OPS_MANAGER, Role.TEAM_MEMBER],
    "view_finance": [Role.CEO, Role.ACCOUNTANT],
}

def require_permission(permission: str):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, current_user=None, **kwargs):
            if current_user.role not in PERMISSIONS.get(permission, []):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Insufficient permissions"
                )
            return await func(*args, current_user=current_user, **kwargs)
        return wrapper
    return decorator
```

---

## 10. Multi-tenancy Strategy

### Tenant Resolution Middleware

```python
# core/middleware.py
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
from core.database import set_tenant_schema

class TenantMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Skip tenant resolution for auth endpoints
        if request.url.path.startswith("/api/v1/auth"):
            return await call_next(request)

        # Extract tenant from JWT token
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            payload = verify_token(token)
            tenant_schema = payload.get("tenant")

            # Set schema for this request
            request.state.tenant_schema = tenant_schema
            await set_tenant_schema(tenant_schema)

        response = await call_next(request)
        return response
```

### Dynamic Schema Switching

```python
# core/database.py
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from contextvars import ContextVar

tenant_context: ContextVar[str] = ContextVar("tenant_schema", default="public")

async def set_tenant_schema(schema: str):
    tenant_context.set(schema)

async def get_session() -> AsyncSession:
    schema = tenant_context.get()
    async with async_session() as session:
        # Set search_path to tenant schema
        await session.execute(f"SET search_path TO {schema}")
        yield session
```

---

## 11. API Design

### RESTful Endpoints

```
# Authentication
POST   /api/v1/auth/register          # Register new user
POST   /api/v1/auth/login             # Login
POST   /api/v1/auth/refresh           # Refresh token
POST   /api/v1/auth/logout            # Logout

# Projects
GET    /api/v1/projects               # List projects
POST   /api/v1/projects               # Create project
GET    /api/v1/projects/{id}          # Get project
PUT    /api/v1/projects/{id}          # Update project
DELETE /api/v1/projects/{id}          # Delete project
GET    /api/v1/projects/{id}/tasks    # Get project tasks
GET    /api/v1/projects/{id}/members  # Get project members

# Tasks
GET    /api/v1/tasks                  # List tasks (with filters)
POST   /api/v1/tasks                  # Create task
GET    /api/v1/tasks/{id}             # Get task
PUT    /api/v1/tasks/{id}             # Update task
DELETE /api/v1/tasks/{id}             # Delete task
PATCH  /api/v1/tasks/{id}/status      # Update task status
PATCH  /api/v1/tasks/{id}/assign      # Assign task

# Chat
GET    /api/v1/chat/channels          # List channels
POST   /api/v1/chat/channels          # Create channel
GET    /api/v1/chat/channels/{id}     # Get channel
GET    /api/v1/chat/channels/{id}/messages  # Get messages (paginated)
POST   /api/v1/chat/channels/{id}/messages  # Send message (REST fallback)

# Ideas Battlefield
GET    /api/v1/ideas                  # List ideas
POST   /api/v1/ideas                  # Submit idea
GET    /api/v1/ideas/{id}             # Get idea with stages
POST   /api/v1/ideas/{id}/process     # Start/continue processing
POST   /api/v1/ideas/{id}/decide      # CEO decision
GET    /api/v1/ideas/history          # Ideas history log

# Users
GET    /api/v1/users/me               # Current user profile
PUT    /api/v1/users/me               # Update profile
GET    /api/v1/users                  # List team members
GET    /api/v1/users/{id}             # Get user profile

# Workspace
GET    /api/v1/workspace/dashboard    # Personal dashboard data
GET    /api/v1/workspace/tasks        # My tasks
GET    /api/v1/workspace/calendar     # My calendar
GET    /api/v1/workspace/notifications # My notifications
```

### API Response Format

```json
// Success response
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 100
  }
}

// Error response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {"field": "email", "message": "Invalid email format"}
    ]
  }
}
```

---

## 12. Security Considerations

### Input Validation
- All inputs validated with Pydantic schemas
- SQL injection prevention via SQLAlchemy ORM
- XSS prevention via proper output encoding

### Authentication Security
- Passwords hashed with bcrypt (cost factor 12)
- JWT tokens with short expiry (30 min access, 7 day refresh)
- Refresh token rotation
- Secure cookie options for token storage

### API Security
- Rate limiting per user/IP
- CORS properly configured
- HTTPS enforced
- Request size limits

### Data Isolation
- Schema-per-tenant ensures data isolation
- All queries scoped to tenant schema
- Cross-tenant access prevented at middleware level

---

## 13. Deployment Architecture

### Docker Compose (Production)

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./certbot/conf:/etc/letsencrypt
    depends_on:
      - api
      - web

  web:
    build:
      context: ./apps/web
      dockerfile: ../../docker/Dockerfile.web
    environment:
      - VITE_API_URL=https://api.projectflow.io
      - VITE_WS_URL=wss://api.projectflow.io

  api:
    build:
      context: ./apps/api
      dockerfile: ../../docker/Dockerfile.api
    environment:
      - DATABASE_URL=postgresql+asyncpg://user:pass@db:5432/projectflow
      - REDIS_URL=redis://redis:6379
      - SECRET_KEY=${SECRET_KEY}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    depends_on:
      - db
      - redis

  celery:
    build:
      context: ./apps/api
      dockerfile: ../../docker/Dockerfile.api
    command: celery -A celery_app worker -l info
    environment:
      - DATABASE_URL=postgresql+asyncpg://user:pass@db:5432/projectflow
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=projectflow

  redis:
    image: redis:alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### Server Requirements (MVP)

| Resource | Minimum | Recommended |
|----------|---------|-------------|
| CPU | 2 cores | 4 cores |
| RAM | 4 GB | 8 GB |
| Storage | 40 GB SSD | 80 GB SSD |
| Bandwidth | 1 TB/mo | 2 TB/mo |

**Estimated Monthly Cost (Hetzner):** ~$15-30/month for MVP

---

## Next Steps

1. **Set up monorepo structure**
2. **Scaffold FastAPI backend**
3. **Scaffold React frontend**
4. **Implement authentication system**
5. **Build core project/task management**
6. **Add real-time chat**
7. **Implement Ideas Battlefield**

See `IMPLEMENTATION_PLAN.md` for detailed roadmap.
