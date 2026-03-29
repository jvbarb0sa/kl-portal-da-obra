

## Client Sidebar — UX Improvements

### Issues Found

1. **Footer spacing is off** — `pt-[24px]` above actions creates an awkward gap between profile block and actions (Settings/Logout). Should be tighter and more intentional.

2. **No unread badge on Chat** (Internal sidebar) — The `useChatUnreadCount` hook is imported but never used to show a badge on the Chat nav item.

3. **Dev credit still in code** (Internal sidebar) — "Desenvolvido por FCS-STUDIO" block is still present despite memory saying it was removed.

4. **Nav items could have slightly taller touch targets** — Current `py-1.5` (6px vertical) is tight. Bumping to `py-2` (8px) would improve click/tap comfort without bloating.

5. **Separator between nav and footer is inconsistent** — The profile block has a border-top, then actions have another border-top, creating a double-line effect. Better to use a single subtle separator.

6. **Bottom safe area** — No bottom padding in sidebar for shorter screens where footer actions could clip.

### Proposed Changes

#### Both Sidebars (`ClientLayout.tsx` + `InternalLayout.tsx`)

| What | Before | After |
|------|--------|-------|
| Nav item height | `py-1.5` | `py-2` |
| Nav item margin | `my-[1px]` | `my-[2px]` |
| Footer structure | Profile (border-top) + Actions (border-top) = double border | Single border-top on footer wrapper, no border between profile and actions |
| Actions top padding | `pt-[24px]` | `pt-2` |
| Bottom spacer | `h-8` | `h-5` (or `pb-5` on container) |

#### Internal Sidebar Only
- Remove the "Desenvolvido por FCS-STUDIO" block (lines 148-157)
- Add unread count badge to Chat nav item using the already-imported `useChatUnreadCount`

### Files to Edit (2)
1. `src/layouts/ClientLayout.tsx` — Tighten footer spacing, improve nav item targets
2. `src/layouts/InternalLayout.tsx` — Same + remove dev credit + add chat badge

