

## Plan: Elevate Project Detail as Core Workspace

### Current State Assessment
The project detail pages already have: header with status/stages/deadline, UpdateTimeline component, DocumentList, Calls list, Costs table, and visibility filtering. The core structure is solid.

### Key Gaps to Address

**1. Timeline is not the primary block** — Currently buried inside a tab alongside documents and calls. The prompt demands it "dominate the page."

**2. Timeline is update-only** — It only shows `Update` entries. A real operational timeline should merge stage changes, document uploads, calls, and updates into one chronological feed with type indicators.

**3. Calls missing participants** — Attendees exist in data but aren't displayed.

**4. Page layout doesn't prioritize operational questions** — "What's happening now? What's next? Who's responsible?"

---

### Changes

#### A. New type: `TimelineEntry` in `src/types/index.ts`
Add a union-style interface to represent any timeline event:
```
type TimelineEntryType = 'update' | 'stage_change' | 'document' | 'call';
```
Used to synthesize a unified feed from existing data.

#### B. New helper: `getProjectTimeline()` in `src/data/mock.ts`
Combines updates, documents (as upload events), calls (as meeting events), and stage completions into a single sorted array. Each entry has: `type`, `title`, `content`, `authorId`, `createdAt`, `isClientVisible`, `metadata`.

#### C. Rewrite `src/components/UpdateTimeline.tsx` → Support unified timeline
- Accept `TimelineEntry[]` instead of `Update[]`
- Render type-specific icons (MessageSquare for update, Layers for stage change, FileText for document, Phone for call)
- Keep existing visual pattern (dot + line + content card)
- Keep visibility badges for internal view
- Keep comment thread rendering for update-type entries

#### D. Restructure `src/pages/internal/InternalProjectDetail.tsx`
Current: Header → Stage Progress → Tabs(Stages, Updates, Costs, Documents, Calls)

New layout (vertical flow, no tab for timeline):
1. **Header** — same pattern, add "next milestone" clearly
2. **Stage Progress bar** — same component
3. **Timeline** — OUTSIDE tabs, directly below progress, as the primary content block. Full unified timeline with all entry types and visibility flags.
4. **Tabs** below timeline for: Etapas | Custos | Documentos | Chamadas (secondary reference sections)

#### E. Restructure `src/pages/client/ClientProjectDetail.tsx`
Same principle:
1. Header (same)
2. Stage Progress (same)  
3. Timeline — primary block, client-visible entries only, unified feed
4. Tabs: Documentos | Chamadas (comment form moves to bottom of timeline section)

#### F. Enhance Calls display
Add attendee names (resolved from teamMembers/clients) in both the timeline entry and the Calls tab list.

---

### What stays unchanged
- All existing components (StatusBadge, StageProgress, DocumentList, MentionTextarea)
- All CSS/design system tokens
- Layout structure (sidebar + content)
- Project list pages
- All existing visual patterns (panel, divide-y, px-5 py-4, font-mono-data, etc.)

### Estimated scope
- 1 type addition
- 1 new helper function
- 1 component enhancement (UpdateTimeline)
- 2 page restructures (InternalProjectDetail, ClientProjectDetail)
- Minor enhancement to calls display

