

## Redesign — ClientTeam: Cards Premium

The current page uses compact rows inside a single surface container. The user wants individual **cards** for each team member — larger, more visual, with proper spacing.

### Design (matching Apple-level system)

**Hero Card** — full width, white card with gradient stripe (navy→orange), same pattern as Profile pages.

**Team Member Cards** — grid layout (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`), each card:
- White background, `border: 1px solid #e2e8f0`, `border-radius: 14px`
- **Avatar**: 56px rounded-xl (green bg for active, navy/primary bg for others), with online dot indicator
- **Name**: 15px/700/#0d1829, online badge inline
- **Role**: 13px/500/#4a5568
- **Active project+stage**: green text, 12px
- **Stage badges**: outline `StatusBadge` chips showing assigned stages (up to 3)
- **Email button**: bottom-right, icon button with hover effect
- Hover: `border-color: #cbd5e1`, subtle shadow lift

**Section headers**: uppercase labels ("ATIVOS NA OBRA" with green dot, "DEMAIS PROFISSIONAIS") above each grid group.

### File Changes

**`src/pages/client/ClientTeam.tsx`** — Full rewrite:
1. Replace `surface-hero` with inline-styled hero card (gradient stripe, white bg, border-radius 16px) matching Profile pattern
2. Replace `TeamRow` with `TeamCard` component using the card layout described above
3. Use `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4` for card grids
4. Keep all existing data logic (members, stages, presence, active filtering) unchanged
5. Section labels use `fontSize: 13, fontWeight: 700, uppercase, letterSpacing: 0.06em, color: #a0aec0`
6. Empty state gets a proper card container

