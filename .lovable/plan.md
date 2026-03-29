

## Apply Orange Hero Header to All Client Portal Pages

### Current State
- **Dashboard** (`ClientDashboard.tsx`): Uses `DashboardHero` — full orange gradient with KPIs
- **5 other pages** (Projects, Timeline, Documents, Team, Calls): Use `PageHero` — white card with thin Navy-to-Orange gradient stripe
- **Profile**: Has its own layout (no hero)
- **Settings**: Redirects to Profile
- **ProjectDetail**: Has its own custom header

### Plan
Update the shared `PageHero` component to use the orange gradient background (matching the DashboardHero pattern), so all 5 pages using it automatically get the new style. Then apply the same pattern to `ClientProjectDetail`.

### Changes

**1. `src/components/PageHero.tsx`** — Restyle to orange gradient
- Background: `linear-gradient(135deg, #e8472a 0%, #c73a22 100%)` with geometric pattern overlay (same as DashboardHero)
- Title: white, 20px bold
- Subtitle: `rgba(255,255,255,0.75)`, 13px
- Children slot: keep as-is but ensure white text/icons
- Border-radius: 16px, no top stripe (the whole card IS the accent now)
- Add subtle bottom border for separation

This single change will automatically update: ClientProjects, ClientTimeline, ClientDocuments, ClientTeam, ClientCalls.

**2. `src/pages/client/ClientProjectDetail.tsx`** — Add orange PageHero
- Import and use `PageHero` for the project detail header with project name and status info

**3. Contrast fixes in page children**
- Review the `children` passed to `PageHero` on each page (stat counters, buttons) and ensure they use white/translucent-white colors instead of dark colors, since the background is now orange.
- Files to touch: `ClientProjects.tsx`, `ClientDocuments.tsx`, `ClientTeam.tsx`, `ClientCalls.tsx`

### Files to Edit (6)
1. `src/components/PageHero.tsx` — Orange gradient + pattern overlay + white typography
2. `src/pages/client/ClientProjects.tsx` — White contrast for children stats
3. `src/pages/client/ClientDocuments.tsx` — White contrast for children stats/buttons
4. `src/pages/client/ClientTeam.tsx` — White contrast for children stats
5. `src/pages/client/ClientCalls.tsx` — White contrast for children stats/buttons
6. `src/pages/client/ClientProjectDetail.tsx` — Add PageHero usage

> **Note**: The internal portal also uses `PageHero`. To avoid breaking it, we'll add a `variant` prop (`"default" | "orange"`) so internal pages keep the current white style while client pages use the orange variant.

