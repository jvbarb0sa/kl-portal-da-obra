

## UI Refinements - Client Dashboard

Based on the current state, here are targeted improvements across the 3 dashboard zones:

### 1. Hero Polish (DashboardHero.tsx)
- Add a subtle geometric pattern overlay (CSS-only) for visual depth instead of just radial gradients
- Increase the greeting font size from 28px to 30px for more visual impact
- Add a thin white/transparent bottom border to the hero for cleaner separation
- Improve the KPI widget with slightly larger number font (28px) and more padding between sections

### 2. Zone 3 Responsiveness (ClientDashboard.tsx)
- Change the grid from fixed `1fr 300px` to `1fr 320px` with a responsive fallback to single column on smaller viewports using CSS `@container` or media queries
- Add `minHeight` to the activity feed card so empty states look balanced

### 3. Activity Feed Polish (DashboardActivityFeed.tsx)
- Add a section label above the card matching the "Obra em destaque" pattern (10px uppercase label)
- Increase icon container from 34px to 36px with slightly rounded corners (10px)
- Add a subtle left border accent on hover (2px colored line matching the item type)
- Improve empty state with more padding and softer illustration

### 4. Quick Access Polish (DashboardQuickAccess.tsx)
- Add a section label above matching the pattern
- Increase icon container from 38px to 40px
- Add subtle hover scale transform (1.01) for a more tactile feel
- Make badge pulse animation for pending approvals to draw attention

### 5. Project Spotlight Refinements (DashboardProjectSpotlight.tsx)
- Add a subtle top gradient stripe (1.5px, Navy to Orange) matching the PageHero pattern for visual consistency
- Refine footer padding for better breathing room

### Files to Edit
- `src/components/client-dashboard/DashboardHero.tsx` - Hero visual refinements
- `src/components/client-dashboard/DashboardActivityFeed.tsx` - Feed polish
- `src/components/client-dashboard/DashboardQuickAccess.tsx` - Quick access polish
- `src/components/client-dashboard/DashboardProjectSpotlight.tsx` - Spotlight stripe + footer
- `src/pages/client/ClientDashboard.tsx` - Grid responsiveness + section labels

