

## Plano: Notificações em tempo real para checklist concluído por outro membro

### O que muda
Quando outro membro da equipe marcar um item de checklist como concluído, uma notificação aparecerá automaticamente no dropdown — sem precisar recarregar a página.

### Abordagem

**1. Habilitar Realtime na tabela `checklist_items` (migração)**
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.checklist_items;
```

**2. `src/components/NotificationDropdown.tsx`**
- Adicionar listener `.on('postgres_changes', { event: 'UPDATE', table: 'checklist_items' })` ao channel existente
- Quando `completed` mudar de `false` para `true` (comparando `payload.old` vs `payload.new`):
  - Buscar o `stage` correspondente via `stage_id` para obter o nome da etapa e `project_id`
  - Ignorar se o usuário atual foi quem fez a alteração (comparar via store local ou flag)
  - Gerar notificação tipo `'checklist'` com label do item e nome da etapa

**Filtro "outro membro"**: Como `checklist_items` não tem `user_id`, a notificação local já é criada pelo `toggleChecklistItem`. Para evitar duplicata, verificar se já existe uma notificação recente (últimos 2s) com o mesmo título antes de adicionar.

### Escopo
- 1 migração (habilitar realtime)
- 1 arquivo editado (`NotificationDropdown.tsx`)

