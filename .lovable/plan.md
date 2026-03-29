

## Global Spacing Standardization

### Problem
Page padding, section gaps, and component internal spacing are inconsistent across both portals:

| Page | Padding | Gap |
|------|---------|-----|
| Internal Dashboard | `p-4 md:p-7` | `space-y-5` |
| Internal Projects | `p-4 md:p-7` | `space-y-5` |
| Internal Costs | `p-4 md:p-8` | `space-y-5` |
| Internal Team | `p-4 md:p-8` | `space-y-6` |
| Internal Timeline | `p-4 md:p-7` | `space-y-5` |
| Internal Clients | `p-4 md:p-6` | `space-y-5` |
| Internal Users | `p-4 md:p-7` | `space-y-5` |
| Internal Analytics | `p-4 md:p-7` | `space-y-5` |
| Client Dashboard | inline `28px 32px` | inline `gap: 20` |
| Client Projects | `p-5 md:p-8` | `space-y-6` |
| Client Documents | `p-5 md:p-8` | `space-y-5` |
| Client Team | `p-5 md:p-8` | `space-y-6` |
| Client Calls | `p-5 md:p-8` | `space-y-5` |
| Client Timeline | `p-5 md:p-8` | `space-y-6` |
| Client ProjectDetail | `p-4 md:p-8` | mixed |

### Solution — Standardize to one spacing rhythm per portal

**Internal portal**: `p-5 md:p-7 space-y-6` (comfortable but dense, operational feel)
**Client portal**: `p-5 md:p-8 space-y-6` (slightly more breathing room, premium feel)
**Client Dashboard**: Convert inline styles to match `p-5 md:p-8`, gap from 20px to `space-y-6` (24px)

### Changes

#### 1. Internal Pages — Normalize to `p-5 md:p-7 space-y-6`
- `InternalDashboard.tsx` — `p-4 md:p-7 space-y-5` -> `p-5 md:p-7 space-y-6`
- `InternalProjects.tsx` — `p-4 md:p-7 space-y-5` -> `p-5 md:p-7 space-y-6`
- `InternalCosts.tsx` — `p-4 md:p-8 space-y-5` -> `p-5 md:p-7 space-y-6`
- `InternalTeam.tsx` — already `space-y-6`, just fix `p-4 md:p-8` -> `p-5 md:p-7`
- `InternalTimeline.tsx` — `p-4 md:p-7 space-y-5` -> `p-5 md:p-7 space-y-6`
- `InternalClients.tsx` — `p-4 md:p-6 space-y-5` -> `p-5 md:p-7 space-y-6`
- `InternalUsers.tsx` — `p-4 md:p-7 space-y-5` -> `p-5 md:p-7 space-y-6`
- `InternalAnalytics.tsx` — `p-4 md:p-7 space-y-5` -> `p-5 md:p-7 space-y-6`

#### 2. Client Pages — Normalize to `p-5 md:p-8 space-y-6`
- `ClientDocuments.tsx` — `space-y-5` -> `space-y-6`
- `ClientCalls.tsx` — `space-y-5` -> `space-y-6`
- `ClientDashboard.tsx` — Replace inline padding `28px 32px` with className `p-5 md:p-8`, replace inline `gap: 20` with `space-y-6`
- `ClientProjectDetail.tsx` — `p-4 md:p-8` -> `p-5 md:p-8`, standardize internal `mb-4 md:mb-8` to `mb-6 md:mb-8`

#### 3. Panel internal padding — Standardize `p-5 md:p-6`
- `ClientProjectDetail.tsx` — Various panels use `p-4 md:p-5`, `p-5`, `p-6` inconsistently. Normalize to `p-5 md:p-6` for primary panels, `p-4 md:p-5` for compact/secondary panels.

#### 4. Section label spacing — Standardize `mb-4` after section labels
- Several pages use `mb-3` after `.section-label`, others `mb-4`. Normalize to `mb-3` (tighter is better for labels).

### Files to Edit (12)
1. `src/pages/internal/InternalDashboard.tsx`
2. `src/pages/internal/InternalProjects.tsx`
3. `src/pages/internal/InternalCosts.tsx`
4. `src/pages/internal/InternalTeam.tsx`
5. `src/pages/internal/InternalTimeline.tsx`
6. `src/pages/internal/InternalClients.tsx`
7. `src/pages/internal/InternalUsers.tsx`
8. `src/pages/internal/InternalAnalytics.tsx`
9. `src/pages/client/ClientDashboard.tsx`
10. `src/pages/client/ClientDocuments.tsx`
11. `src/pages/client/ClientCalls.tsx`
12. `src/pages/client/ClientProjectDetail.tsx`

Each change is a single-line wrapper class update (find `p-4 md:p-X space-y-Y` -> standardized value). ClientDashboard requires converting inline styles to Tailwind classes.

