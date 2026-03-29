

## Fix Dark Mode on Client Dashboard (Início)

### Problem
The dashboard components still use hardcoded light-mode pastel hex colors for icon backgrounds and status badge backgrounds. These light pastels (`#f0fdf4`, `#eff6ff`, `#fffbeb`, `#f5f3ff`, `#fef2f2`) become glaring white spots on a dark card surface.

### Files to Edit (3)

**1. `src/components/client-dashboard/DashboardProjectSpotlight.tsx`**
- `statusMap` (lines 18-25): The `bg` values are light pastels. Replace with pairs or use CSS approach: keep the border/text colors but make `bg` use a low-opacity version of the border color, e.g. `rgba(16,185,129,0.1)` instead of `#f0fdf4`.
- `CompactProjectCard` (line 272): overdue badge uses hardcoded `background: '#fef2f2'` — replace with `rgba(239,68,68,0.1)`.
- `InsightLine` `colorMap.warning` (line 139): `#92400e` is a light-mode-only dark amber — replace with `hsl(var(--foreground))` or keep the amber but use one that works in both modes.

**2. `src/components/client-dashboard/DashboardActivityFeed.tsx`**
- `iconConfig` (lines 18-21): `bg` values `#f0fdf4`, `#eff6ff` — replace with `rgba()` versions: `rgba(16,185,129,0.08)`, `rgba(59,130,246,0.08)`.
- Empty state icon bg (line 50): same `#f0fdf4` — replace with `rgba(16,185,129,0.08)`.

**3. `src/components/client-dashboard/DashboardQuickAccess.tsx`**
- `actions` array (lines 21-40): icon `bg` values `#fffbeb`, `#eff6ff`, `#f0fdf4`, `#f5f3ff` — replace with rgba versions of corresponding icon colors at ~8% opacity: `rgba(245,158,11,0.08)`, `rgba(59,130,246,0.08)`, `rgba(16,185,129,0.08)`, `rgba(139,92,246,0.08)`.

### Strategy
Replace all pastel hex backgrounds with `rgba(accent_color, 0.08-0.1)`. This works in both light and dark mode because:
- Light mode: subtle tinted background on white card (visually similar to the pastels)
- Dark mode: subtle tinted background on dark card (looks correct)

The icon colors themselves (`#10b981`, `#3b82f6`, `#f59e0b`, `#8b5cf6`, `#ef4444`) are functional accent colors that maintain sufficient contrast in both modes — they stay as-is.

The `DashboardHero.tsx` orange gradient hero is a brand element with white text on a colored surface — no changes needed.

