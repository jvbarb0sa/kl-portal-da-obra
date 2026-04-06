

## Converter TeamSpotlightDrawer de Drawer para Dialog

O drawer (bottom sheet) atual fica estranho no desktop. Vamos trocar para um `Dialog` (modal centralizado), mantendo todo o conteúdo interno igual.

### Alterações

**`src/components/team/TeamSpotlightDrawer.tsx`**
- Substituir `Drawer`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription` por `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`
- Ajustar o `onOpenChange` para usar a mesma lógica de fechar
- Manter `max-h-[85vh] overflow-y-auto` no conteúdo interno
- Definir `sm:max-w-lg` no `DialogContent` para largura controlada

Nenhuma alteração nos componentes que consomem (InternalTeam, ClientTeam) — as props `open`, `onClose`, `member` permanecem idênticas.

