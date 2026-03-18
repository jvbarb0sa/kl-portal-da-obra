

## MVP Structure Plan — KL | Hub da Obra

This plan creates the full frontend scaffold for a dual-experience construction tracking platform: **Client Portal** and **Internal Team Panel**. All pages use mock data (no backend yet). The design system tokens are already in place.

---

### Architecture

Two separate route trees with distinct layouts and sidebars, sharing the same design system:

```text
/                        → Landing / redirect logic
/login                   → Shared login page

/client/                 → Client layout wrapper
  /client/projects       → Project list
  /client/projects/:id   → Project detail (stages, updates, docs, calls)
  /client/documents      → Documents hub
  /client/calls          → Calls / schedule

/internal/               → Internal layout wrapper
  /internal/dashboard    → Operations dashboard (KPIs)
  /internal/projects     → Projects list
  /internal/projects/:id → Project workspace (stages, costs, timeline, notes)
  /internal/costs        → Costs & purchases overview
  /internal/team         → Team & stage leaders
  /internal/timeline     → Simple Gantt view
```

---

### Files to Create

**Shared**
- `src/types/index.ts` — TypeScript interfaces for all entities (Project, Stage, Update, Comment, Document, Call, Cost, TeamMember, Client)
- `src/data/mock.ts` — Mock data for all entities
- `src/components/StatusBadge.tsx` — Reusable status indicator
- `src/components/StageProgress.tsx` — Stage progress bar with milestone markers
- `src/components/UpdateTimeline.tsx` — Timeline of updates (used in both portals)
- `src/components/DocumentList.tsx` — Document cards/rows
- `src/pages/Login.tsx` — Login page (email/password form, no auth wired yet)

**Client Portal**
- `src/layouts/ClientLayout.tsx` — Sidebar + header for client view (simpler nav: Projects, Documents, Calls)
- `src/pages/client/ClientProjects.tsx` — List of client's projects with status cards
- `src/pages/client/ClientProjectDetail.tsx` — Single project view: current stage, progress, update timeline, comments, documents, calls, milestones
- `src/pages/client/ClientDocuments.tsx` — All documents across projects
- `src/pages/client/ClientCalls.tsx` — Scheduled calls and request form

**Internal Panel**
- `src/layouts/InternalLayout.tsx` — Full sidebar with all nav items (Dashboard, Projects, Costs, Team, Timeline)
- `src/pages/internal/InternalDashboard.tsx` — KPI cards, active projects summary, pending items (evolve current Index page)
- `src/pages/internal/InternalProjects.tsx` — Full projects table with filters
- `src/pages/internal/InternalProjectDetail.tsx` — Workspace: stages view, cost tracking, internal notes, client-visible vs internal updates, documents, calls, team assignments
- `src/pages/internal/InternalCosts.tsx` — Costs and purchases table
- `src/pages/internal/InternalTeam.tsx` — Team members and stage assignments
- `src/pages/internal/InternalTimeline.tsx` — Simple horizontal Gantt (CSS-based bars, no heavy library)

**Files to Modify**
- `src/App.tsx` — Add all routes with nested layouts

---

### Core Types (src/types/index.ts)

Key interfaces:
- **Project**: id, name, clientId, status, currentStageId, startDate, deadline, budget, description
- **Stage**: id, projectId, name, order, status, leaderId, startDate, endDate, progress
- **Update**: id, projectId, stageId, content, createdAt, authorId, isClientVisible
- **Comment**: id, updateId, content, authorId, createdAt
- **Document**: id, projectId, name, type (contract/technical/report), url, uploadedAt
- **Call**: id, projectId, date, duration, notes, status (scheduled/completed/cancelled)
- **Cost**: id, projectId, stageId, description, amount, category, date, status (pending/approved/paid)
- **TeamMember**: id, name, role, email, avatar
- **Client**: id, name, company, email

---

### Layout Design

**Client Layout**: Clean, minimal sidebar (240px). Logo top, 3 nav items (Obras, Documentos, Chamadas), user avatar bottom. Content area with header showing project name breadcrumb.

**Internal Layout**: Uses the shadcn Sidebar component with collapsible="icon". 6 nav items with icons. Active route highlighted with 3px primary border. Badge count on pending items. Settings gear in footer.

Both layouts share: dark mode toggle in header, consistent panel/card styling, font-mono-data for all numbers.

---

### Project Detail Page Structure

**Client view** — tabs or sections:
1. Overview (status, stage, progress bar, next milestone, deadline)
2. Atualizacoes (client-visible updates timeline + comment form)
3. Documentos (project documents list)
4. Chamadas (calls history + request button)

**Internal view** — tabs:
1. Overview (same + budget, internal status)
2. Etapas (stages list with drag/reorder, assign leads, set dates)
3. Atualizacoes (all updates, toggle client-visible flag)
4. Custos (project costs table, add cost form)
5. Documentos (upload + manage)
6. Chamadas (log meetings, schedule)
7. Notas Internas (private team notes)

---

### Simple Gantt

CSS-based horizontal bars. Each stage is a row. Bar width = duration proportional to total project timeline. Color = stage status. No drag interaction in MVP. Uses the existing status color tokens.

---

### Implementation Order

1. Types and mock data
2. Shared components (StatusBadge, StageProgress, UpdateTimeline, DocumentList)
3. Login page
4. Internal layout + sidebar
5. Internal dashboard (migrate current Index)
6. Internal projects list + detail
7. Internal costs, team, timeline pages
8. Client layout + sidebar
9. Client projects list + detail
10. Client documents + calls
11. App.tsx routing

This is purely frontend with mock data. Authentication and Supabase backend will be a separate phase.

