

## Plano: Notificação ao concluir item de checklist

### O que muda
Quando um item de checklist for marcado como concluído, uma notificação in-app será gerada automaticamente no dropdown de notificações.

### Abordagem
Duas alterações simples — uma no store que faz o toggle, outra no tipo de notificação:

**1. `src/stores/notificationStore.ts`**
- Adicionar `'checklist'` ao union type de `Notification.type`

**2. `src/stores/checklistStore.ts`**
- Importar `addNotification` do notificationStore
- Após marcar um item como concluído (`newValue === true`), chamar `addNotification` com tipo `'checklist'`, título do item e nome da etapa

**3. `src/components/NotificationDropdown.tsx`**
- Adicionar ícone `CheckSquare` e cor para o tipo `'checklist'` nos mapas `typeIcon` e `typeColor`

### Escopo
- 3 arquivos editados, nenhuma migração

