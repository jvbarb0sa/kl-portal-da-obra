

## Fix Dark Mode Across All Client Portal Pages

### Root Cause
The entire client portal uses **hardcoded hex colors** instead of Tailwind/CSS custom properties. Every `bg-white`, `color: '#0d1829'`, `border: '1px solid #e2e8f0'`, `background: '#f0f2f5'` etc. ignores dark mode completely.

### Affected Files (6)
1. `src/pages/client/ClientDashboard.tsx` — hardcoded `#f0f2f5` page background
2. `src/components/client-dashboard/DashboardHero.tsx` — orange hero (OK, stays as-is)
3. `src/components/client-dashboard/DashboardProjectSpotlight.tsx` — `bg-white`, `#0d1829`, `#e2e8f0`, `#f1f5f9`, `#a0aec0`, `#f4f6f9`, `#f9fafb` all hardcoded
4. `src/components/client-dashboard/DashboardActivityFeed.tsx` — same pattern: `bg-white`, `#0d1829`, `#e2e8f0`, `#f9fafb`
5. `src/components/client-dashboard/DashboardQuickAccess.tsx` — same: `bg-white`, `#0d1829`, `#e2e8f0`, `#f4f6f9`
6. `src/pages/client/ClientProjectDetail.tsx` — likely same issues throughout

### Color Mapping (hex → Tailwind token)

| Hardcoded | Semantic | Tailwind class / CSS var |
|-----------|----------|--------------------------|
| `#f0f2f5` / `bg-white` page bg | App background | `bg-background` |
| `bg-white` on cards | Card surface | `bg-card` |
| `#e2e8f0` borders | Border | `border-border` / `hsl(var(--border))` |
| `#f1f5f9` subtle borders | Lighter border | `hsl(var(--border) / 0.5)` |
| `#0d1829` text | Foreground | `text-foreground` / `hsl(var(--foreground))` |
| `#4a5568` body text | Secondary text | `text-foreground/80` |
| `#718096` muted text | Muted | `text-muted-foreground` |
| `#a0aec0` labels | Weaker muted | `text-muted-foreground/60` |
| `#f4f6f9` / `#f9fafb` hover bg | Accent/muted bg | `hsl(var(--accent))` |
| `#f0fdf4`, `#eff6ff`, `#fffbeb`, `#f5f3ff` icon bgs | Keep as-is (functional colors with dark variants) | Add dark: opacity adjustment |

### Changes per file

**1. `ClientDashboard.tsx`** (line 119)
- Replace `style={{ background: '#f0f2f5' }}` → `className="bg-background"`

**2. `DashboardProjectSpotlight.tsx`**
- `SpotlightCard`: Replace `bg-white` → `bg-card`, hardcoded borders → `border border-border`, `#0d1829` text → `text-foreground`, `#a0aec0` → `text-muted-foreground/60`, footer `#f9fafb` → `bg-muted/50`, `#f1f5f9` borders → `border-border/50`
- `CompactProjectCard`: Same pattern — `bg-white` → `bg-card`, borders/text to tokens
- `OutlineBadge`: Add dark mode variants for status badge backgrounds
- `StageSegments`: `#e2e8f0` track → `hsl(var(--border))`
- `TimelineMini`: `#e2e8f0` line → `hsl(var(--border))`, `#a0aec0` labels → muted-foreground
- `InsightLine`: Color mappings for positive/warning/neutral tones with dark variants
- Hover handlers: Replace hardcoded hex with CSS variable references

**3. `DashboardActivityFeed.tsx`**
- Card wrapper: `bg-white` → `bg-card`, border → `border border-border`
- Title `#0d1829` → `text-foreground`
- Item hover bg `#f9fafb` → use CSS var `hsl(var(--accent))`
- Item border bottom `#f9fafb` → `hsl(var(--border) / 0.3)`
- Subtitle/time `#a0aec0` → `text-muted-foreground/60`
- Icon backgrounds: Add slight opacity reduction for dark mode (e.g., `opacity: 0.15` on dark)

**4. `DashboardQuickAccess.tsx`**
- Card wrapper: `bg-white` → `bg-card`, border → tokens
- Label `#0d1829` → `text-foreground`
- Hover bg `#f4f6f9` → `hsl(var(--accent))`
- Icon backgrounds: Same dark-mode opacity treatment
- Chevron `#cbd5e1` → `text-muted-foreground/40`

**5. `ClientProjectDetail.tsx`**
- Audit and replace all hardcoded colors with Tailwind tokens (same mapping)

### Strategy
Convert inline `style={{ color: '#xxx' }}` to either:
- Tailwind `className` when possible (cleaner)
- `style={{ color: 'hsl(var(--foreground))' }}` when inline styles are needed (e.g., complex objects)

The DashboardHero orange gradient is **intentionally hardcoded** and stays unchanged — it's a brand element that should look the same in both modes.

### Files to Edit (5)
1. `src/pages/client/ClientDashboard.tsx`
2. `src/components/client-dashboard/DashboardProjectSpotlight.tsx`
3. `src/components/client-dashboard/DashboardActivityFeed.tsx`
4. `src/components/client-dashboard/DashboardQuickAccess.tsx`
5. `src/pages/client/ClientProjectDetail.tsx`

