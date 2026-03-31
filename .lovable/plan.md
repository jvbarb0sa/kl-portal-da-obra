

## Clarear os tons de cinza do painel do cliente

O problema: os elementos `bg-muted` (que usam `--black-haze-200`, ~86% lightness) aparecem escuros demais sobre os cards brancos. Ícones, KPI widget e badges ficam com cinza pesado.

### Alterações

**1. `DashboardHero.tsx`**
- KPI widget: trocar `bg-muted` para `bg-black-haze-50` (97% lightness — quase branco)
- Separadores: manter `bg-border`

**2. `DashboardQuickAccess.tsx`**
- Ícone circular: trocar `bg-muted` para `bg-black-haze-50`
- Badge chip: trocar `bg-muted` para `bg-black-haze-50`
- Action button: trocar `bg-muted` para `bg-black-haze-50`

**3. `PageHero.tsx`**
- Ícone container: trocar `bg-muted` para `bg-black-haze-50`

**4. `HeroStatChip` (em `PageHero.tsx`)**
- Container: trocar `bg-muted` para `bg-black-haze-50`
- Ícone interno: trocar `bg-background` para `bg-white`

Isso usa a escala Black Haze já definida no sistema — o tom 50 (220 14% 97%) é quase branco, criando contraste suave sem parecer pesado.

