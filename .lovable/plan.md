

## Fix Dark Mode on "Minha Conta" Pages

### Problem
Both `ClientProfile.tsx` and `InternalProfile.tsx` use **hardcoded hex colors** in inline styles everywhere -- backgrounds (`#f4f6f9`, `#ffffff`), text (`#0d1829`, `#718096`, `#a0aec0`), borders (`#e2e8f0`, `#f1f5f9`). These never change when dark mode is active.

### Solution
Replace all hardcoded colors with Tailwind CSS classes that respond to dark mode, using the project's existing HSL token system.

### Mapping

| Hardcoded | Tailwind replacement |
|-----------|---------------------|
| `background: '#f4f6f9'` (page) | `className="bg-background"` |
| `background: '#ffffff'` (cards) | `className="bg-card"` |
| `color: '#0d1829'` (titles) | `className="text-foreground"` |
| `color: '#718096'` (muted) | `className="text-muted-foreground"` |
| `color: '#a0aec0'` (subtle) | `className="text-muted-foreground/70"` |
| `border: '#e2e8f0'` | `className="border border-border"` |
| `border-bottom: '#f1f5f9'` (dividers) | `className="border-b border-border/50"` |
| Theme selector `background: '#ffffff'` | `className="bg-card"` |
| Theme selector active bg | `className="bg-primary/5"` |

### Files to Edit (2)

1. **`src/pages/client/ClientProfile.tsx`** — Replace inline style colors with Tailwind classes throughout the component + sub-components (`SectionCard`, `SectionTitle`, `InfoRow`).

2. **`src/pages/internal/InternalProfile.tsx`** — Same treatment. Both files share identical sub-components, so the fix is mirrored.

### Key Changes Per File
- **Page wrapper**: `style={{ background: '#f4f6f9' }}` → `className="bg-background"`
- **Title h1**: hardcoded color → `className="text-foreground"`
- **Tab buttons**: hardcoded colors → `className="text-primary"` / `className="text-muted-foreground"` + `border-primary` / `border-transparent`
- **SectionCard**: hardcoded white bg/border → `className="bg-card border border-border rounded-[14px] p-6"`
- **SectionTitle**: hardcoded color → `className="text-foreground"`
- **InfoRow**: hardcoded border/colors → Tailwind border + text classes
- **All text instances** using inline `color:` → appropriate Tailwind text class
- **Dividers**: `background: '#f1f5f9'` → `className="bg-border/50"`
- **Appearance theme buttons**: hardcoded bg/border → dark-aware classes

