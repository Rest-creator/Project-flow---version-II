# ProjectFlow - Database Schema Design

**Version:** 1.0
**Date:** February 2026
**Strategy:** Schema-per-tenant (PostgreSQL)

---

## Table of Contents

1. [Multi-tenancy Architecture](#1-multi-tenancy-architecture)
2. [Entity Relationship Diagrams](#2-entity-relationship-diagrams)
3. [Public Schema Tables](#3-public-schema-tables)
4. [Tenant Schema Tables](#4-tenant-schema-tables)
5. [Complete SQL Definitions](#5-complete-sql-definitions)

---

## 1. Multi-tenancy Architecture

### Strategy: Schema-per-Tenant

```
┌─────────────────────────────────────────────────────────────────┐
│                        PostgreSQL Database                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    PUBLIC SCHEMA                          │   │
│  │  (Shared across all tenants)                             │   │
│  │                                                           │   │
│  │  • tenants          - Company/organization records        │   │
│  │  • global_users     - User authentication records         │   │
│  │  • user_tenants     - User-tenant memberships            │   │
│  │  • ai_providers     - AI provider configurations         │   │
│  │  • system_settings  - Platform-wide settings             │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌─────────────────────┐  ┌─────────────────────┐               │
│  │  tenant_acme_corp   │  │  tenant_startup_xyz  │  ...         │
│  │  (Company A)        │  │  (Company B)         │              │
│  │                     │  │                      │              │
│  │  • users            │  │  • users             │              │
│  │  • projects         │  │  • projects          │              │
│  │  • tasks            │  │  • tasks             │              │
│  │  • chat_*           │  │  • chat_*            │              │
│  │  • ideas_*          │  │  • ideas_*           │              │
│  │  • finance_*        │  │  • finance_*         │              │
│  │  • documents_*      │  │  • documents_*       │              │
│  │  • ...              │  │  • ...               │              │
│  └─────────────────────┘  └─────────────────────┘               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Schema Naming Convention
- `public` - Shared tables
- `tenant_{uuid_short}` - Company-specific tables (e.g., `tenant_a1b2c3d4`)

---

## 2. Entity Relationship Diagrams

### 2.1 Core ERD - Users, Projects & Tasks

```
                                    PUBLIC SCHEMA
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│    tenants      │     │  global_users   │     │  user_tenants   │
├─────────────────┤     ├─────────────────┤     ├─────────────────┤
│ id (PK)         │◄────│ id (PK)         │────►│ user_id (FK)    │
│ name            │     │ email           │     │ tenant_id (FK)  │
│ slug            │     │ password_hash   │     │ is_owner        │
│ schema_name     │     │ email_verified  │     │ role            │
│ plan            │     │ created_at      │     │ joined_at       │
│ settings (JSON) │     │ updated_at      │     └─────────────────┘
│ created_at      │     └─────────────────┘
└─────────────────┘

─────────────────────────────────────────────────────────────────────
                           TENANT SCHEMA
─────────────────────────────────────────────────────────────────────

┌─────────────────┐                              ┌─────────────────┐
│     users       │                              │    clients      │
├─────────────────┤                              ├─────────────────┤
│ id (PK)         │                              │ id (PK)         │
│ global_user_id  │                              │ name            │
│ first_name      │                              │ email           │
│ last_name       │        ┌───────────┐         │ phone           │
│ role            │        │           │         │ company         │
│ avatar_url      │        │           │         │ industry        │
│ is_active       │        │           │         │ notes           │
│ last_login_at   │        ▼           │         │ created_at      │
└────────┬────────┘  ┌─────────────────┴───┐     └────────┬────────┘
         │           │      projects       │              │
         │           ├─────────────────────┤              │
         │           │ id (PK)             │◄─────────────┘
         │           │ name                │
         │           │ description         │
         │           │ client_id (FK)      │
         │           │ owner_id (FK)       │◄─────────────────┐
         │           │ status              │                  │
         │           │ start_date          │                  │
         │           │ due_date            │                  │
         │           │ settings (JSON)     │                  │
         │           │ created_at          │                  │
         │           └──────────┬──────────┘                  │
         │                      │                             │
         │                      │ 1:N                         │
         │                      ▼                             │
         │           ┌─────────────────────┐                  │
         │           │       tasks         │                  │
         │           ├─────────────────────┤                  │
         │           │ id (PK)             │                  │
         │           │ project_id (FK)     │                  │
         │           │ title               │                  │
         │           │ description         │                  │
         ├──────────►│ assignee_id (FK)    │                  │
         │           │ reporter_id (FK)    │◄─────────────────┤
         │           │ status              │                  │
         │           │ priority            │                  │
         │           │ due_date            │                  │
         │           │ estimated_hours     │                  │
         │           │ position            │                  │
         │           │ parent_task_id (FK) │ (self-ref)       │
         │           │ milestone_id (FK)   │────────────────┐ │
         │           │ created_at          │                │ │
         │           └─────────────────────┘                │ │
         │                                                  │ │
         │           ┌─────────────────────┐                │ │
         │           │  project_members    │                ▼ │
         │           ├─────────────────────┤    ┌────────────────┐
         └──────────►│ user_id (FK)        │    │   milestones   │
                     │ project_id (FK)     │    ├────────────────┤
                     │ role                │    │ id (PK)        │
                     │ joined_at           │    │ project_id (FK)│
                     └─────────────────────┘    │ title          │
                                                │ description    │
                                                │ due_date       │
                                                │ status         │
                                                │ created_at     │
                                                └────────────────┘
```

### 2.2 Chat System ERD

```
┌─────────────────┐         ┌─────────────────────┐
│     users       │         │    chat_channels    │
├─────────────────┤         ├─────────────────────┤
│ id (PK)         │◄───┐    │ id (PK)             │
└─────────────────┘    │    │ name                │
                       │    │ type                │──── 'project' | 'direct' | 'group'
┌─────────────────┐    │    │ project_id (FK)     │──── NULL for non-project channels
│    projects     │    │    │ description         │
├─────────────────┤    │    │ created_by (FK)     │◄───┐
│ id (PK)         │◄───┼────│ created_at          │    │
└─────────────────┘    │    └──────────┬──────────┘    │
                       │               │               │
                       │               │ 1:N           │
                       │               ▼               │
                       │    ┌─────────────────────┐    │
                       │    │ chat_channel_members│    │
                       │    ├─────────────────────┤    │
                       ├────│ user_id (FK)        │    │
                       │    │ channel_id (FK)     │    │
                       │    │ role                │    │
                       │    │ last_read_at        │    │
                       │    │ notifications_muted │    │
                       │    │ joined_at           │    │
                       │    └─────────────────────┘    │
                       │                               │
                       │    ┌─────────────────────┐    │
                       │    │   chat_messages     │    │
                       │    ├─────────────────────┤    │
                       ├────│ sender_id (FK)      │────┘
                       │    │ channel_id (FK)     │
                       │    │ content             │
                       │    │ message_type        │──── 'text' | 'file' | 'system'
                       │    │ reply_to_id (FK)    │ (self-ref)
                       │    │ is_edited           │
                       │    │ is_deleted          │
                       │    │ metadata (JSON)     │
                       │    │ created_at          │
                       │    │ updated_at          │
                       │    └─────────────────────┘
                       │
                       │    ┌─────────────────────┐
                       │    │  chat_attachments   │
                       │    ├─────────────────────┤
                       │    │ id (PK)             │
                       │    │ message_id (FK)     │
                       │    │ file_name           │
                       │    │ file_type           │
                       │    │ file_size           │
                       │    │ file_url            │
                       └────│ uploaded_by (FK)    │
                            │ created_at          │
                            └─────────────────────┘
```

### 2.3 Ideas Battlefield ERD

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │◄──────────────────────────────────────────┐
└─────────────────┘                                           │
                                                              │
┌─────────────────┐         ┌─────────────────────────────────┴───┐
│    projects     │         │              ideas                   │
├─────────────────┤         ├─────────────────────────────────────┤
│ id (PK)         │◄────────│ id (PK)                             │
└─────────────────┘         │ title                               │
                            │ description                         │
                            │ category                            │
                            │ submitted_by (FK)                   │◄───┐
                            │ status                              │    │
                            │ current_stage                       │    │
                            │ final_verdict                       │    │
                            │ final_verdict_reasoning             │    │
                            │ ceo_decision                        │    │
                            │ ceo_decision_reason                 │    │
                            │ ceo_decided_by (FK)                 │────┤
                            │ ceo_decided_at                      │    │
                            │ created_project_id (FK)             │    │
                            │ tags (JSON)                         │    │
                            │ created_at                          │    │
                            │ updated_at                          │    │
                            └──────────────┬──────────────────────┘    │
                                           │                           │
                                           │ 1:N                       │
                                           ▼                           │
                            ┌─────────────────────────────────────┐    │
                            │          idea_stages                │    │
                            ├─────────────────────────────────────┤    │
                            │ id (PK)                             │    │
                            │ idea_id (FK)                        │    │
                            │ stage_number                        │    │
                            │ persona_key                         │    │
                            │ persona_name                        │    │
                            │ analysis                            │    │
                            │ sentiment                           │    │
                            │ confidence_score                    │    │
                            │ key_points (JSON)                   │    │
                            │ processing_time_ms                  │    │
                            │ ai_provider                         │    │
                            │ ai_model                            │    │
                            │ created_at                          │    │
                            └─────────────────────────────────────┘    │
                                                                       │
                            ┌─────────────────────────────────────┐    │
                            │        idea_comments                │    │
                            ├─────────────────────────────────────┤    │
                            │ id (PK)                             │    │
                            │ idea_id (FK)                        │    │
                            │ user_id (FK)                        │────┘
                            │ content                             │
                            │ created_at                          │
                            └─────────────────────────────────────┘

                            ┌─────────────────────────────────────┐
                            │     battlefield_config              │
                            ├─────────────────────────────────────┤
                            │ id (PK)                             │
                            │ pipeline_order (JSON)               │
                            │ enabled_personas (JSON)             │
                            │ custom_personas (JSON)              │
                            │ auto_process                        │
                            │ require_ceo_approval                │
                            │ updated_at                          │
                            └─────────────────────────────────────┘
```

### 2.4 Finance Module ERD

```
┌─────────────────┐                    ┌─────────────────┐
│     users       │                    │    clients      │
├─────────────────┤                    ├─────────────────┤
│ id (PK)         │◄──────────┐        │ id (PK)         │◄────────────────┐
└─────────────────┘           │        └─────────────────┘                 │
                              │                                            │
┌─────────────────┐           │        ┌───────────────────────────────────┴──┐
│    projects     │           │        │            invoices                  │
├─────────────────┤           │        ├──────────────────────────────────────┤
│ id (PK)         │◄──────────┼────────│ id (PK)                              │
└─────────────────┘           │        │ invoice_number                       │
                              │        │ client_id (FK)                       │
                              │        │ project_id (FK)                      │
                              │        │ status                               │──── 'draft'|'sent'|'viewed'|'paid'|'overdue'|'cancelled'
                              │        │ issue_date                           │
                              │        │ due_date                             │
                              │        │ subtotal                             │
                              │        │ tax_rate                             │
                              │        │ tax_amount                           │
                              │        │ total                                │
                              │        │ currency                             │
                              │        │ notes                                │
                              │        │ terms                                │
                              ├────────│ created_by (FK)                      │
                              │        │ sent_at                              │
                              │        │ viewed_at                            │
                              │        │ paid_at                              │
                              │        │ created_at                           │
                              │        └──────────────┬───────────────────────┘
                              │                       │
                              │                       │ 1:N
                              │                       ▼
                              │        ┌──────────────────────────────────────┐
                              │        │         invoice_items                │
                              │        ├──────────────────────────────────────┤
                              │        │ id (PK)                              │
                              │        │ invoice_id (FK)                      │
                              │        │ description                          │
                              │        │ quantity                             │
                              │        │ unit_price                           │
                              │        │ amount                               │
                              │        │ position                             │
                              │        └──────────────────────────────────────┘
                              │
                              │        ┌──────────────────────────────────────┐
                              │        │           expenses                   │
                              │        ├──────────────────────────────────────┤
                              │        │ id (PK)                              │
                              │        │ category                             │
                              │        │ description                          │
                              │        │ amount                               │
                              │        │ currency                             │
                              │        │ expense_date                         │
                              │        │ project_id (FK)                      │
                              ├────────│ submitted_by (FK)                    │
                              │        │ status                               │──── 'pending'|'approved'|'rejected'
                              ├────────│ approved_by (FK)                     │
                              │        │ approved_at                          │
                              │        │ receipt_url                          │
                              │        │ notes                                │
                              │        │ created_at                           │
                              │        └──────────────────────────────────────┘
                              │
                              │        ┌──────────────────────────────────────┐
                              │        │           payments                   │
                              │        ├──────────────────────────────────────┤
                              │        │ id (PK)                              │
                              │        │ type                                 │──── 'income'|'expense'|'salary'|'contractor'
                              │        │ invoice_id (FK)                      │ (nullable)
                              │        │ expense_id (FK)                      │ (nullable)
                              │        │ amount                               │
                              │        │ currency                             │
                              │        │ payment_method                       │
                              │        │ reference                            │
                              │        │ payment_date                         │
                              ├────────│ recorded_by (FK)                     │
                              │        │ notes                                │
                              │        │ created_at                           │
                              │        └──────────────────────────────────────┘
                              │
                              │        ┌──────────────────────────────────────┐
                              │        │         compensation                 │
                              │        ├──────────────────────────────────────┤
                              │        │ id (PK)                              │
                              ├────────│ user_id (FK)                         │
                              │        │ type                                 │──── 'salary'|'equity'|'contractor_fee'|'bonus'
                              │        │ amount                               │
                              │        │ currency                             │
                              │        │ frequency                            │──── 'monthly'|'per_project'|'one_time'
                              │        │ equity_percentage                    │ (for equity type)
                              │        │ effective_date                       │
                              │        │ end_date                             │
                              │        │ is_active                            │
                              │        │ notes                                │
                              │        │ created_at                           │
                              │        │ updated_at                           │
                              │        └──────────────────────────────────────┘
```

### 2.5 Documents & Operations ERD

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │◄──────────────────────────────────────────────────────┐
└─────────────────┘                                                       │
                                                                          │
┌─────────────────┐         ┌─────────────────────────────────────────────┴──┐
│    projects     │         │              documents                          │
├─────────────────┤         ├────────────────────────────────────────────────┤
│ id (PK)         │◄────────│ id (PK)                                        │
└─────────────────┘         │ title                                          │
                            │ type                                           │──── 'document'|'sop'|'policy'|'template'
                            │ category                                       │
                            │ content                                        │ (markdown/rich text)
                            │ project_id (FK)                                │ (nullable)
                            │ department                                     │
                            │ owner_id (FK)                                  │◄───┐
                            │ status                                         │    │
                            │ version                                        │    │
                            │ is_ai_generated                                │    │
                            │ ai_generation_prompt                           │    │
                            │ is_published                                   │    │
                            │ access_level                                   │──── 'public'|'department'|'role'|'private'
                            │ tags (JSON)                                    │    │
                            │ created_at                                     │    │
                            │ updated_at                                     │    │
                            │ published_at                                   │    │
                            └──────────────┬─────────────────────────────────┘    │
                                           │                                      │
                            ┌──────────────┴──────────────┐                       │
                            │                             │                       │
                            ▼                             ▼                       │
             ┌────────────────────────┐    ┌────────────────────────┐             │
             │   document_versions    │    │  document_permissions  │             │
             ├────────────────────────┤    ├────────────────────────┤             │
             │ id (PK)                │    │ id (PK)                │             │
             │ document_id (FK)       │    │ document_id (FK)       │             │
             │ version_number         │    │ user_id (FK)           │─────────────┤
             │ content                │    │ role                   │             │
             │ change_summary         │    │ can_view               │             │
             │ created_by (FK)        │────│ can_edit               │             │
             │ created_at             │    │ can_delete             │             │
             └────────────────────────┘    │ granted_by (FK)        │─────────────┤
                                           │ granted_at             │             │
                                           └────────────────────────┘             │
                                                                                  │
             ┌────────────────────────┐                                           │
             │        folders         │                                           │
             ├────────────────────────┤                                           │
             │ id (PK)                │                                           │
             │ name                   │                                           │
             │ parent_id (FK)         │ (self-ref for nesting)                    │
             │ owner_id (FK)          │───────────────────────────────────────────┤
             │ access_level           │                                           │
             │ created_at             │                                           │
             └────────────────────────┘                                           │
                                                                                  │
             ┌────────────────────────┐                                           │
             │    document_files      │    (attachments/uploads)                  │
             ├────────────────────────┤                                           │
             │ id (PK)                │                                           │
             │ document_id (FK)       │ (nullable - for standalone files)         │
             │ folder_id (FK)         │                                           │
             │ file_name              │                                           │
             │ file_type              │                                           │
             │ file_size              │                                           │
             │ file_url               │                                           │
             │ uploaded_by (FK)       │───────────────────────────────────────────┘
             │ created_at             │
             └────────────────────────┘
```

### 2.6 Time Tracking & Objectives ERD

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│     users       │         │    projects     │         │     tasks       │
├─────────────────┤         ├─────────────────┤         ├─────────────────┤
│ id (PK)         │◄────┐   │ id (PK)         │◄────┐   │ id (PK)         │◄───┐
└─────────────────┘     │   └─────────────────┘     │   └─────────────────┘    │
                        │                           │                          │
                        │   ┌───────────────────────┴──────────────────────────┴──┐
                        │   │                    time_entries                      │
                        │   ├─────────────────────────────────────────────────────┤
                        │   │ id (PK)                                             │
                        ├───│ user_id (FK)                                        │
                        │   │ project_id (FK)                                     │
                        │   │ task_id (FK)                                        │
                        │   │ description                                         │
                        │   │ hours                                               │
                        │   │ date                                                │
                        │   │ billable                                            │
                        │   │ created_at                                          │
                        │   │ updated_at                                          │
                        │   └─────────────────────────────────────────────────────┘
                        │
                        │   ┌─────────────────────────────────────────────────────┐
                        │   │                company_objectives                   │
                        │   ├─────────────────────────────────────────────────────┤
                        │   │ id (PK)                                             │
                        │   │ title                                               │
                        │   │ description                                         │
                        │   │ type                                                │──── 'objective'|'key_result'
                        │   │ parent_id (FK)                                      │ (self-ref for OKR hierarchy)
                        ├───│ owner_id (FK)                                       │
                        │   │ target_value                                        │
                        │   │ current_value                                       │
                        │   │ unit                                                │
                        │   │ start_date                                          │
                        │   │ end_date                                            │
                        │   │ status                                              │
                        │   │ progress_percentage                                 │
                        │   │ created_at                                          │
                        │   │ updated_at                                          │
                        │   └──────────────────────────┬──────────────────────────┘
                        │                              │
                        │                              │ N:M
                        │                              ▼
                        │   ┌─────────────────────────────────────────────────────┐
                        │   │           objective_projects                        │
                        │   ├─────────────────────────────────────────────────────┤
                        │   │ objective_id (FK)                                   │
                        │   │ project_id (FK)                                     │
                        │   │ contribution_weight                                 │
                        │   └─────────────────────────────────────────────────────┘
                        │
                        │   ┌─────────────────────────────────────────────────────┐
                        │   │              daily_checkins                         │
                        │   ├─────────────────────────────────────────────────────┤
                        │   │ id (PK)                                             │
                        ├───│ user_id (FK)                                        │
                        │   │ date                                                │
                        │   │ status                                              │──── 'submitted'|'skipped'
                        │   │ mood                                                │
                        │   │ blockers                                            │
                        │   │ accomplishments                                     │
                        │   │ planned_tasks                                       │
                        │   │ created_at                                          │
                        │   └─────────────────────────────────────────────────────┘
                        │
                        │   ┌─────────────────────────────────────────────────────┐
                        │   │              activity_logs                          │
                        │   ├─────────────────────────────────────────────────────┤
                        │   │ id (PK)                                             │
                        └───│ user_id (FK)                                        │
                            │ action                                              │
                            │ entity_type                                         │
                            │ entity_id                                           │
                            │ metadata (JSON)                                     │
                            │ ip_address                                          │
                            │ user_agent                                          │
                            │ created_at                                          │
                            └─────────────────────────────────────────────────────┘
```

### 2.7 Notifications & System ERD

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │◄──────────────────────────────────────────────────────┐
└─────────────────┘                                                       │
                                                                          │
             ┌─────────────────────────────────────────────────────────────┴──┐
             │                    notifications                               │
             ├────────────────────────────────────────────────────────────────┤
             │ id (PK)                                                        │
             │ user_id (FK)                                                   │
             │ type                                                           │
             │ title                                                          │
             │ message                                                        │
             │ entity_type                                                    │
             │ entity_id                                                      │
             │ action_url                                                     │
             │ is_read                                                        │
             │ read_at                                                        │
             │ is_ai_generated                                                │
             │ priority                                                       │──── 'low'|'normal'|'high'|'urgent'
             │ requires_ceo_review                                            │ (for AI alerts)
             │ ceo_reviewed                                                   │
             │ ceo_reviewed_at                                                │
             │ ceo_action                                                     │
             │ created_at                                                     │
             └────────────────────────────────────────────────────────────────┘

             ┌────────────────────────────────────────────────────────────────┐
             │                notification_preferences                        │
             ├────────────────────────────────────────────────────────────────┤
             │ id (PK)                                                        │
             │ user_id (FK)                                                   │◄─────┐
             │ notification_type                                              │      │
             │ email_enabled                                                  │      │
             │ push_enabled                                                   │      │
             │ in_app_enabled                                                 │      │
             │ updated_at                                                     │      │
             └────────────────────────────────────────────────────────────────┘      │
                                                                                     │
             ┌────────────────────────────────────────────────────────────────┐      │
             │                   company_settings                             │      │
             ├────────────────────────────────────────────────────────────────┤      │
             │ id (PK)                                                        │      │
             │ key                                                            │      │
             │ value (JSON)                                                   │      │
             │ category                                                       │      │
             │ updated_by (FK)                                                │──────┤
             │ updated_at                                                     │      │
             └────────────────────────────────────────────────────────────────┘      │
                                                                                     │
             ┌────────────────────────────────────────────────────────────────┐      │
             │                    audit_logs                                  │      │
             ├────────────────────────────────────────────────────────────────┤      │
             │ id (PK)                                                        │      │
             │ user_id (FK)                                                   │──────┘
             │ action                                                         │
             │ entity_type                                                    │
             │ entity_id                                                      │
             │ old_values (JSON)                                              │
             │ new_values (JSON)                                              │
             │ ip_address                                                     │
             │ user_agent                                                     │
             │ created_at                                                     │
             └────────────────────────────────────────────────────────────────┘

             ┌────────────────────────────────────────────────────────────────┐
             │                  company_announcements                         │
             ├────────────────────────────────────────────────────────────────┤
             │ id (PK)                                                        │
             │ title                                                          │
             │ content                                                        │
             │ type                                                           │──── 'general'|'important'|'urgent'
             │ author_id (FK)                                                 │
             │ is_published                                                   │
             │ published_at                                                   │
             │ expires_at                                                     │
             │ target_roles (JSON)                                            │
             │ created_at                                                     │
             │ updated_at                                                     │
             └────────────────────────────────────────────────────────────────┘
```

---

## 3. Public Schema Tables

### 3.1 tenants

```sql
CREATE TABLE public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    schema_name VARCHAR(100) UNIQUE NOT NULL,
    plan VARCHAR(50) NOT NULL DEFAULT 'free',
    plan_started_at TIMESTAMP WITH TIME ZONE,
    plan_expires_at TIMESTAMP WITH TIME ZONE,
    max_users INTEGER DEFAULT 5,
    max_storage_gb INTEGER DEFAULT 5,
    features_enabled JSONB DEFAULT '[]',
    settings JSONB DEFAULT '{}',
    branding JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_plan CHECK (plan IN ('free', 'growth', 'enterprise'))
);

CREATE INDEX idx_tenants_slug ON public.tenants(slug);
CREATE INDEX idx_tenants_active ON public.tenants(is_active) WHERE is_active = true;
```

### 3.2 global_users

```sql
CREATE TABLE public.global_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email_verified BOOLEAN DEFAULT false,
    email_verified_at TIMESTAMP WITH TIME ZONE,
    password_changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP WITH TIME ZONE,
    mfa_enabled BOOLEAN DEFAULT false,
    mfa_secret VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_global_users_email ON public.global_users(email);
```

### 3.3 user_tenants

```sql
CREATE TABLE public.user_tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.global_users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    is_owner BOOLEAN DEFAULT false,
    role VARCHAR(50) NOT NULL DEFAULT 'team_member',
    invited_by UUID REFERENCES public.global_users(id),
    invited_at TIMESTAMP WITH TIME ZONE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,

    UNIQUE(user_id, tenant_id),
    CONSTRAINT valid_role CHECK (role IN ('ceo', 'cto', 'ops_manager', 'accountant', 'team_member', 'contractor'))
);

CREATE INDEX idx_user_tenants_user ON public.user_tenants(user_id);
CREATE INDEX idx_user_tenants_tenant ON public.user_tenants(tenant_id);
```

### 3.4 refresh_tokens

```sql
CREATE TABLE public.refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.global_users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    device_info VARCHAR(255),
    ip_address INET,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_user ON public.refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_hash ON public.refresh_tokens(token_hash);
```

---

## 4. Tenant Schema Tables

All tables below exist within each tenant's schema (e.g., `tenant_abc123.users`).

### 4.1 users

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    global_user_id UUID NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(200),
    role VARCHAR(50) NOT NULL DEFAULT 'team_member',
    title VARCHAR(100),
    department VARCHAR(100),
    avatar_url VARCHAR(500),
    phone VARCHAR(50),
    timezone VARCHAR(50) DEFAULT 'UTC',
    locale VARCHAR(10) DEFAULT 'en',
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMP WITH TIME ZONE,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_role CHECK (role IN ('ceo', 'cto', 'ops_manager', 'accountant', 'team_member', 'contractor'))
);

CREATE INDEX idx_users_global ON users(global_user_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = true;
```

### 4.2 clients

```sql
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    company VARCHAR(255),
    industry VARCHAR(100),
    website VARCHAR(255),
    address TEXT,
    notes TEXT,
    status VARCHAR(50) DEFAULT 'active',
    tags JSONB DEFAULT '[]',
    custom_fields JSONB DEFAULT '{}',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_status CHECK (status IN ('active', 'inactive', 'prospect'))
);

CREATE INDEX idx_clients_name ON clients(name);
CREATE INDEX idx_clients_status ON clients(status);
```

### 4.3 projects

```sql
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    owner_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'active',
    priority VARCHAR(20) DEFAULT 'medium',
    start_date DATE,
    due_date DATE,
    completed_at TIMESTAMP WITH TIME ZONE,
    budget DECIMAL(15, 2),
    currency VARCHAR(3) DEFAULT 'USD',
    settings JSONB DEFAULT '{}',
    tags JSONB DEFAULT '[]',
    color VARCHAR(7),
    icon VARCHAR(50),
    is_archived BOOLEAN DEFAULT false,
    archived_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_status CHECK (status IN ('planning', 'active', 'on_hold', 'completed', 'cancelled')),
    CONSTRAINT valid_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent'))
);

CREATE INDEX idx_projects_owner ON projects(owner_id);
CREATE INDEX idx_projects_client ON projects(client_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_archived ON projects(is_archived) WHERE is_archived = false;
```

### 4.4 project_members

```sql
CREATE TABLE project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member',
    permissions JSONB DEFAULT '{}',
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    added_by UUID REFERENCES users(id),

    UNIQUE(project_id, user_id),
    CONSTRAINT valid_role CHECK (role IN ('owner', 'lead', 'member', 'viewer'))
);

CREATE INDEX idx_project_members_project ON project_members(project_id);
CREATE INDEX idx_project_members_user ON project_members(user_id);
```

### 4.5 milestones

```sql
CREATE TABLE milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    completed_at TIMESTAMP WITH TIME ZONE,
    position INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_status CHECK (status IN ('pending', 'in_progress', 'completed', 'overdue'))
);

CREATE INDEX idx_milestones_project ON milestones(project_id);
CREATE INDEX idx_milestones_due ON milestones(due_date);
```

### 4.6 tasks

```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    milestone_id UUID REFERENCES milestones(id) ON DELETE SET NULL,
    parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'todo',
    priority VARCHAR(20) DEFAULT 'medium',
    assignee_id UUID REFERENCES users(id),
    reporter_id UUID NOT NULL REFERENCES users(id),
    due_date DATE,
    start_date DATE,
    estimated_hours DECIMAL(6, 2),
    actual_hours DECIMAL(6, 2) DEFAULT 0,
    position INTEGER DEFAULT 0,
    tags JSONB DEFAULT '[]',
    custom_fields JSONB DEFAULT '{}',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_status CHECK (status IN ('todo', 'in_progress', 'in_review', 'blocked', 'done', 'cancelled')),
    CONSTRAINT valid_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent'))
);

CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_assignee ON tasks(assignee_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due ON tasks(due_date);
CREATE INDEX idx_tasks_parent ON tasks(parent_task_id);
CREATE INDEX idx_tasks_milestone ON tasks(milestone_id);
```

### 4.7 task_comments

```sql
CREATE TABLE task_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    is_edited BOOLEAN DEFAULT false,
    edited_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_task_comments_task ON task_comments(task_id);
```

### 4.8 Chat Tables

```sql
-- Chat channels
CREATE TABLE chat_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255),
    description TEXT,
    type VARCHAR(50) NOT NULL,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),
    is_archived BOOLEAN DEFAULT false,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_type CHECK (type IN ('project', 'direct', 'group', 'announcement'))
);

CREATE INDEX idx_chat_channels_project ON chat_channels(project_id);
CREATE INDEX idx_chat_channels_type ON chat_channels(type);

-- Channel members
CREATE TABLE chat_channel_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member',
    last_read_at TIMESTAMP WITH TIME ZONE,
    notifications_muted BOOLEAN DEFAULT false,
    muted_until TIMESTAMP WITH TIME ZONE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(channel_id, user_id),
    CONSTRAINT valid_role CHECK (role IN ('owner', 'admin', 'member'))
);

CREATE INDEX idx_channel_members_channel ON chat_channel_members(channel_id);
CREATE INDEX idx_channel_members_user ON chat_channel_members(user_id);

-- Messages
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    message_type VARCHAR(50) DEFAULT 'text',
    reply_to_id UUID REFERENCES chat_messages(id) ON DELETE SET NULL,
    is_edited BOOLEAN DEFAULT false,
    edited_at TIMESTAMP WITH TIME ZONE,
    is_deleted BOOLEAN DEFAULT false,
    deleted_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_message_type CHECK (message_type IN ('text', 'file', 'image', 'system', 'ai_insight'))
);

CREATE INDEX idx_chat_messages_channel ON chat_messages(channel_id);
CREATE INDEX idx_chat_messages_sender ON chat_messages(sender_id);
CREATE INDEX idx_chat_messages_created ON chat_messages(created_at DESC);

-- Message attachments
CREATE TABLE chat_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT,
    file_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_chat_attachments_message ON chat_attachments(message_id);
```

### 4.9 Ideas Battlefield Tables

```sql
-- Ideas
CREATE TABLE ideas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    submitted_by UUID NOT NULL REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'submitted',
    current_stage INTEGER DEFAULT 0,
    total_stages INTEGER DEFAULT 7,
    final_verdict VARCHAR(50),
    final_verdict_reasoning TEXT,
    strategic_alignment_score INTEGER,
    ceo_decision VARCHAR(50),
    ceo_decision_reason TEXT,
    ceo_decided_by UUID REFERENCES users(id),
    ceo_decided_at TIMESTAMP WITH TIME ZONE,
    created_project_id UUID REFERENCES projects(id),
    tags JSONB DEFAULT '[]',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_status CHECK (status IN ('submitted', 'processing', 'completed', 'approved', 'rejected', 'shelved')),
    CONSTRAINT valid_verdict CHECK (final_verdict IS NULL OR final_verdict IN ('approve', 'reject', 'shelve')),
    CONSTRAINT valid_ceo_decision CHECK (ceo_decision IS NULL OR ceo_decision IN ('approved', 'rejected', 'shelved'))
);

CREATE INDEX idx_ideas_submitted_by ON ideas(submitted_by);
CREATE INDEX idx_ideas_status ON ideas(status);
CREATE INDEX idx_ideas_created ON ideas(created_at DESC);

-- Idea stages (AI persona outputs)
CREATE TABLE idea_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    stage_number INTEGER NOT NULL,
    persona_key VARCHAR(50) NOT NULL,
    persona_name VARCHAR(100) NOT NULL,
    analysis TEXT NOT NULL,
    sentiment VARCHAR(50),
    confidence_score DECIMAL(3, 2),
    key_points JSONB DEFAULT '[]',
    strengths JSONB DEFAULT '[]',
    weaknesses JSONB DEFAULT '[]',
    recommendations JSONB DEFAULT '[]',
    raw_response JSONB,
    processing_time_ms INTEGER,
    ai_provider VARCHAR(50),
    ai_model VARCHAR(100),
    tokens_used INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(idea_id, stage_number),
    CONSTRAINT valid_persona CHECK (persona_key IN ('critic', 'analyst', 'risk_assessor', 'optimist', 'devils_advocate', 'customer_lens', 'company_ai'))
);

CREATE INDEX idx_idea_stages_idea ON idea_stages(idea_id);

-- Idea comments
CREATE TABLE idea_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    is_ceo_note BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_idea_comments_idea ON idea_comments(idea_id);

-- Battlefield configuration
CREATE TABLE battlefield_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_order JSONB DEFAULT '["critic", "analyst", "risk_assessor", "optimist", "devils_advocate", "customer_lens", "company_ai"]',
    enabled_personas JSONB DEFAULT '["critic", "analyst", "risk_assessor", "optimist", "devils_advocate", "customer_lens", "company_ai"]',
    custom_personas JSONB DEFAULT '[]',
    auto_process BOOLEAN DEFAULT true,
    require_ceo_approval BOOLEAN DEFAULT true,
    default_ai_provider VARCHAR(50) DEFAULT 'anthropic',
    company_context TEXT,
    company_objectives TEXT,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4.10 Finance Tables

```sql
-- Invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID NOT NULL REFERENCES clients(id),
    project_id UUID REFERENCES projects(id),
    status VARCHAR(50) DEFAULT 'draft',
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0,
    tax_rate DECIMAL(5, 2) DEFAULT 0,
    tax_amount DECIMAL(15, 2) DEFAULT 0,
    discount_amount DECIMAL(15, 2) DEFAULT 0,
    total DECIMAL(15, 2) NOT NULL DEFAULT 0,
    amount_paid DECIMAL(15, 2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    notes TEXT,
    terms TEXT,
    footer TEXT,
    created_by UUID REFERENCES users(id),
    sent_at TIMESTAMP WITH TIME ZONE,
    sent_to VARCHAR(255),
    viewed_at TIMESTAMP WITH TIME ZONE,
    paid_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_status CHECK (status IN ('draft', 'sent', 'viewed', 'partially_paid', 'paid', 'overdue', 'cancelled'))
);

CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due ON invoices(due_date);

-- Invoice items
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    description VARCHAR(500) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL DEFAULT 1,
    unit_price DECIMAL(15, 2) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_invoice_items_invoice ON invoice_items(invoice_id);

-- Expenses
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    expense_date DATE NOT NULL,
    project_id UUID REFERENCES projects(id),
    submitted_by UUID NOT NULL REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'pending',
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    receipt_url VARCHAR(500),
    notes TEXT,
    tags JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_status CHECK (status IN ('pending', 'approved', 'rejected', 'reimbursed'))
);

CREATE INDEX idx_expenses_submitted_by ON expenses(submitted_by);
CREATE INDEX idx_expenses_status ON expenses(status);
CREATE INDEX idx_expenses_date ON expenses(expense_date);

-- Payments
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(50) NOT NULL,
    invoice_id UUID REFERENCES invoices(id),
    expense_id UUID REFERENCES expenses(id),
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50),
    reference VARCHAR(255),
    payment_date DATE NOT NULL,
    recorded_by UUID REFERENCES users(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_type CHECK (type IN ('income', 'expense', 'salary', 'contractor', 'refund', 'other'))
);

CREATE INDEX idx_payments_type ON payments(type);
CREATE INDEX idx_payments_date ON payments(payment_date);

-- Compensation
CREATE TABLE compensation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2),
    currency VARCHAR(3) DEFAULT 'USD',
    frequency VARCHAR(50),
    equity_percentage DECIMAL(5, 2),
    vesting_schedule JSONB,
    effective_date DATE NOT NULL,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_type CHECK (type IN ('salary', 'equity', 'contractor_fee', 'bonus', 'commission')),
    CONSTRAINT valid_frequency CHECK (frequency IS NULL OR frequency IN ('monthly', 'bi_weekly', 'weekly', 'per_project', 'one_time'))
);

CREATE INDEX idx_compensation_user ON compensation(user_id);
CREATE INDEX idx_compensation_active ON compensation(is_active) WHERE is_active = true;
```

### 4.11 Documents Tables

```sql
-- Folders
CREATE TABLE folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES folders(id) ON DELETE CASCADE,
    owner_id UUID NOT NULL REFERENCES users(id),
    access_level VARCHAR(50) DEFAULT 'private',
    color VARCHAR(7),
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_access CHECK (access_level IN ('private', 'team', 'department', 'public'))
);

CREATE INDEX idx_folders_parent ON folders(parent_id);
CREATE INDEX idx_folders_owner ON folders(owner_id);

-- Documents
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    category VARCHAR(100),
    content TEXT,
    content_format VARCHAR(50) DEFAULT 'markdown',
    folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    department VARCHAR(100),
    owner_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'draft',
    version INTEGER DEFAULT 1,
    is_ai_generated BOOLEAN DEFAULT false,
    ai_generation_prompt TEXT,
    ai_provider VARCHAR(50),
    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP WITH TIME ZONE,
    published_by UUID REFERENCES users(id),
    access_level VARCHAR(50) DEFAULT 'private',
    tags JSONB DEFAULT '[]',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_type CHECK (type IN ('document', 'sop', 'policy', 'template', 'handbook', 'guide')),
    CONSTRAINT valid_status CHECK (status IN ('draft', 'review', 'approved', 'published', 'archived'))
);

CREATE INDEX idx_documents_owner ON documents(owner_id);
CREATE INDEX idx_documents_type ON documents(type);
CREATE INDEX idx_documents_folder ON documents(folder_id);
CREATE INDEX idx_documents_project ON documents(project_id);

-- Document versions
CREATE TABLE document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    content TEXT NOT NULL,
    change_summary TEXT,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(document_id, version_number)
);

CREATE INDEX idx_document_versions_document ON document_versions(document_id);

-- Document files (attachments)
CREATE TABLE document_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    folder_id UUID REFERENCES folders(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT,
    file_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_document_files_document ON document_files(document_id);
CREATE INDEX idx_document_files_folder ON document_files(folder_id);
```

### 4.12 Time Tracking & Objectives

```sql
-- Time entries
CREATE TABLE time_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    project_id UUID NOT NULL REFERENCES projects(id),
    task_id UUID REFERENCES tasks(id),
    description TEXT,
    hours DECIMAL(6, 2) NOT NULL,
    date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    billable BOOLEAN DEFAULT true,
    billed BOOLEAN DEFAULT false,
    invoice_id UUID REFERENCES invoices(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_time_entries_user ON time_entries(user_id);
CREATE INDEX idx_time_entries_project ON time_entries(project_id);
CREATE INDEX idx_time_entries_date ON time_entries(date);
CREATE INDEX idx_time_entries_task ON time_entries(task_id);

-- Company objectives (OKRs)
CREATE TABLE company_objectives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL,
    parent_id UUID REFERENCES company_objectives(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES users(id),
    target_value DECIMAL(15, 2),
    current_value DECIMAL(15, 2) DEFAULT 0,
    unit VARCHAR(50),
    start_date DATE,
    end_date DATE,
    status VARCHAR(50) DEFAULT 'on_track',
    progress_percentage DECIMAL(5, 2) DEFAULT 0,
    is_company_wide BOOLEAN DEFAULT false,
    visibility VARCHAR(50) DEFAULT 'company',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_type CHECK (type IN ('objective', 'key_result')),
    CONSTRAINT valid_status CHECK (status IN ('not_started', 'on_track', 'at_risk', 'behind', 'completed'))
);

CREATE INDEX idx_objectives_parent ON company_objectives(parent_id);
CREATE INDEX idx_objectives_owner ON company_objectives(owner_id);
CREATE INDEX idx_objectives_type ON company_objectives(type);

-- Objective-project links
CREATE TABLE objective_projects (
    objective_id UUID NOT NULL REFERENCES company_objectives(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    contribution_weight DECIMAL(5, 2) DEFAULT 1.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    PRIMARY KEY (objective_id, project_id)
);

-- Daily check-ins
CREATE TABLE daily_checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'submitted',
    mood VARCHAR(50),
    accomplishments TEXT,
    planned_tasks TEXT,
    blockers TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(user_id, date),
    CONSTRAINT valid_status CHECK (status IN ('submitted', 'skipped')),
    CONSTRAINT valid_mood CHECK (mood IS NULL OR mood IN ('great', 'good', 'okay', 'struggling', 'blocked'))
);

CREATE INDEX idx_daily_checkins_user ON daily_checkins(user_id);
CREATE INDEX idx_daily_checkins_date ON daily_checkins(date);
```

### 4.13 Notifications & Audit

```sql
-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    entity_type VARCHAR(50),
    entity_id UUID,
    action_url VARCHAR(500),
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    is_ai_generated BOOLEAN DEFAULT false,
    priority VARCHAR(50) DEFAULT 'normal',
    requires_ceo_review BOOLEAN DEFAULT false,
    ceo_reviewed BOOLEAN DEFAULT false,
    ceo_reviewed_by UUID REFERENCES users(id),
    ceo_reviewed_at TIMESTAMP WITH TIME ZONE,
    ceo_action VARCHAR(50),
    ceo_notes TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_priority CHECK (priority IN ('low', 'normal', 'high', 'urgent'))
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- Notification preferences
CREATE TABLE notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(100) NOT NULL,
    email_enabled BOOLEAN DEFAULT true,
    push_enabled BOOLEAN DEFAULT true,
    in_app_enabled BOOLEAN DEFAULT true,
    digest_frequency VARCHAR(50) DEFAULT 'instant',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(user_id, notification_type),
    CONSTRAINT valid_digest CHECK (digest_frequency IN ('instant', 'hourly', 'daily', 'weekly', 'never'))
);

CREATE INDEX idx_notification_prefs_user ON notification_preferences(user_id);

-- Audit logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- Company settings
CREATE TABLE company_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    category VARCHAR(50),
    description TEXT,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_company_settings_key ON company_settings(key);
CREATE INDEX idx_company_settings_category ON company_settings(category);

-- Company announcements
CREATE TABLE company_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'general',
    author_id UUID NOT NULL REFERENCES users(id),
    is_published BOOLEAN DEFAULT false,
    is_pinned BOOLEAN DEFAULT false,
    published_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    target_roles JSONB DEFAULT '[]',
    target_departments JSONB DEFAULT '[]',
    views_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_type CHECK (type IN ('general', 'important', 'urgent', 'celebration'))
);

CREATE INDEX idx_announcements_published ON company_announcements(is_published, published_at DESC);

-- Activity logs (for user activity tracking)
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    activity_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    description TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at DESC);
```

---

## 5. Complete SQL Definitions

### 5.1 Schema Creation Script

```sql
-- =====================================================
-- ProjectFlow Database Schema
-- Version: 1.0
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- PUBLIC SCHEMA (Shared)
-- =====================================================

-- Tenants table
CREATE TABLE public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    schema_name VARCHAR(100) UNIQUE NOT NULL,
    plan VARCHAR(50) NOT NULL DEFAULT 'free',
    plan_started_at TIMESTAMP WITH TIME ZONE,
    plan_expires_at TIMESTAMP WITH TIME ZONE,
    max_users INTEGER DEFAULT 5,
    max_storage_gb INTEGER DEFAULT 5,
    features_enabled JSONB DEFAULT '[]',
    settings JSONB DEFAULT '{}',
    branding JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_plan CHECK (plan IN ('free', 'growth', 'enterprise'))
);

-- Global users (authentication)
CREATE TABLE public.global_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email_verified BOOLEAN DEFAULT false,
    email_verified_at TIMESTAMP WITH TIME ZONE,
    password_changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP WITH TIME ZONE,
    mfa_enabled BOOLEAN DEFAULT false,
    mfa_secret VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User-tenant memberships
CREATE TABLE public.user_tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.global_users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    is_owner BOOLEAN DEFAULT false,
    role VARCHAR(50) NOT NULL DEFAULT 'team_member',
    invited_by UUID REFERENCES public.global_users(id),
    invited_at TIMESTAMP WITH TIME ZONE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,

    UNIQUE(user_id, tenant_id),
    CONSTRAINT valid_role CHECK (role IN ('ceo', 'cto', 'ops_manager', 'accountant', 'team_member', 'contractor'))
);

-- Refresh tokens
CREATE TABLE public.refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.global_users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    device_info VARCHAR(255),
    ip_address INET,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for public schema
CREATE INDEX idx_tenants_slug ON public.tenants(slug);
CREATE INDEX idx_tenants_active ON public.tenants(is_active) WHERE is_active = true;
CREATE INDEX idx_global_users_email ON public.global_users(email);
CREATE INDEX idx_user_tenants_user ON public.user_tenants(user_id);
CREATE INDEX idx_user_tenants_tenant ON public.user_tenants(tenant_id);
CREATE INDEX idx_refresh_tokens_user ON public.refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_hash ON public.refresh_tokens(token_hash);

-- =====================================================
-- TENANT SCHEMA TEMPLATE
-- Run this for each new tenant, replacing {schema_name}
-- =====================================================

-- CREATE SCHEMA {schema_name};
-- SET search_path TO {schema_name};

-- Then create all tenant tables as shown in sections 4.1 - 4.13
```

### 5.2 Helper Functions

```sql
-- Function to create a new tenant schema
CREATE OR REPLACE FUNCTION public.create_tenant_schema(
    p_tenant_id UUID,
    p_schema_name VARCHAR(100)
) RETURNS VOID AS $$
BEGIN
    -- Create schema
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', p_schema_name);

    -- Set search path
    EXECUTE format('SET search_path TO %I', p_schema_name);

    -- Create all tenant tables (abbreviated - would include all table definitions)
    -- users, clients, projects, tasks, etc.

    -- Reset search path
    SET search_path TO public;
END;
$$ LANGUAGE plpgsql;

-- Function to switch tenant context
CREATE OR REPLACE FUNCTION public.set_tenant_context(
    p_schema_name VARCHAR(100)
) RETURNS VOID AS $$
BEGIN
    EXECUTE format('SET search_path TO %I, public', p_schema_name);
END;
$$ LANGUAGE plpgsql;

-- Trigger function for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## Summary

### Table Count by Module

| Module | Tables |
|--------|--------|
| **Public/Auth** | 4 (tenants, global_users, user_tenants, refresh_tokens) |
| **Core** | 7 (users, clients, projects, project_members, milestones, tasks, task_comments) |
| **Chat** | 4 (chat_channels, chat_channel_members, chat_messages, chat_attachments) |
| **Ideas Battlefield** | 4 (ideas, idea_stages, idea_comments, battlefield_config) |
| **Finance** | 5 (invoices, invoice_items, expenses, payments, compensation) |
| **Documents** | 4 (folders, documents, document_versions, document_files) |
| **Time & Objectives** | 4 (time_entries, company_objectives, objective_projects, daily_checkins) |
| **Notifications & System** | 6 (notifications, notification_preferences, audit_logs, company_settings, company_announcements, activity_logs) |
| **TOTAL** | **38 tables** |

### Key Design Decisions

1. **Schema-per-tenant**: Complete data isolation, easier backups, simpler queries
2. **UUID primary keys**: Better for distributed systems, no sequential guessing
3. **Soft deletes**: Using `is_deleted` / `is_archived` flags where appropriate
4. **JSONB for flexibility**: Settings, tags, custom fields, metadata
5. **Comprehensive audit**: Full audit logging for compliance
6. **Enforced ownership**: Every entity has an owner/creator

This schema is ready for implementation. Let me know if you'd like to discuss any specific tables or make adjustments.
