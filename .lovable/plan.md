

## Padronizar border-radius global para `rounded-[6px]`

O padrão do design system é `rounded-[6px]` (6px). Atualmente, dezenas de componentes usam `rounded-xl` (12px), `rounded-2xl` (16px) e até `rounded-3xl` (24px) em cards, containers, dialogs, drop zones, etc. Apenas elementos circulares (avatares, dots, progress bars) devem manter `rounded-full`.

### O que muda

**1. CSS Global (`src/index.css`)**
- `.panel`: 12px → 6px
- `.surface-hero`: 14px → 6px
- `.surface-primary`: 12px → 6px
- `.surface-support`: 12px → 6px
- `.surface-stream`: 12px → 6px
- `table thead th`: 8px → 6px

**2. Páginas (~7 arquivos)**
- `Login.tsx` — tab switcher, card container
- `ResetPassword.tsx` — icon containers
- `ClientProfile.tsx` / `InternalProfile.tsx` — avatar containers, theme selector cards
- `ClientCalls.tsx` — empty state icon, call card icon
- `ClientDocuments.tsx` — empty state icon
- `ClientProjects.tsx` — empty state icon
- `InternalTeam.tsx` — member cards, avatar containers

**3. Componentes (~25+ arquivos)**
- `AddDocumentDialog.tsx` — AI banner, drop zone, file preview
- `ClientOnboarding.tsx` — onboarding modal, info cards
- `ClientTour.tsx` — tour card
- `EmptyState.tsx` — icon container
- `PortalGuard.tsx` / `ProtectedRoute.tsx` — alert icons
- `ImportStagesWizard.tsx` — drop zone
- `ProjectCard.tsx` — card container
- `CreateProjectWizard.tsx` — step containers
- Chat components (`AudioRecorder`, `ChatInfoPanel`, `MessageBubble`, etc.)
- Financial components (`NewInstallmentWizard`, `ImportInstallmentsWizard`, etc.)
- Dashboard components (various cards)

**4. UI primitives (`src/components/ui/`)**
- `dropdown-menu.tsx` — menu containers
- `alert-dialog.tsx` — dialog container
- `sidebar.tsx` — inset variant

### O que NÃO muda
- `rounded-full` em avatares, dots de status, progress bars, badges pill — estes são circulares por design
- `rounded-lg` em sidebar nav items (8px é aceitável para items de menu internos)
- `rounded-md` em badges (padrão shadcn)

### Regra aplicada
`rounded-xl` → `rounded-[6px]`
`rounded-2xl` → `rounded-[6px]`
`rounded-3xl` → `rounded-[6px]`
`border-radius: 12px/14px` → `border-radius: 6px` (no CSS)

Será um sweep sistemático em ~35 arquivos, tocando apenas as classes de border-radius sem alterar nenhuma lógica ou layout.

