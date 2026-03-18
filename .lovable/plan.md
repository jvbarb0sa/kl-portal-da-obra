

## Plano: Filtros por tipo na timeline unificada

### Alterações

**1. `src/components/UpdateTimeline.tsx`**
- Adicionar estado local `activeFilter` (valor: `'all' | 'update' | 'stage_change' | 'document' | 'call'`)
- Acima da timeline, renderizar uma barra de filtros usando botões compactos (estilo toggle/chip) com os ícones já existentes no `typeConfig`: Todas, Atualizações, Etapas, Documentos, Chamadas
- Filtrar `entries` com base no filtro ativo antes de renderizar
- Usar padrão visual consistente: botões `text-xs` com `bg-muted` quando inativo e `bg-primary/10 text-primary` quando ativo
- Mostrar contagem por tipo em cada filtro (ex: "Atualizações (3)")
- Quando filtro aplicado e sem resultados, mostrar mensagem "Nenhum item deste tipo."

Nenhum outro arquivo precisa ser alterado — o filtro é autossuficiente dentro do componente.

