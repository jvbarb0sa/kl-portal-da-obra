

## Filtro por empresa no Timeline

### Mudança

Adicionar um select/filtro de empresa no topo da página `InternalTimeline`, permitindo filtrar as obras por cliente (empresa). O `GanttChart` já aceita `projects` como prop — basta filtrar antes de passar.

### Arquivo a alterar

**`src/pages/internal/InternalTimeline.tsx`**:
1. Importar `clients` do mock (ou `useClientStore`)
2. Adicionar state `selectedClientId` (default: `'all'`)
3. Renderizar um `Select` no header com opções: "Todas as empresas" + lista de clientes
4. Filtrar `projects` pelo `clientId` selecionado antes de passar ao `GanttChart`

**`src/components/GanttChart.tsx`**:
- Mover título/subtítulo para fora do componente (ou adicionar slot para filtro no header)
- Alternativa mais simples: adicionar prop opcional `headerExtra?: ReactNode` para renderizar o select ao lado do subtítulo

### Estrutura visual

```text
Timeline                          [▼ Todas as empresas]
Visão geral dos cronogramas

┌─ Gantt filtrado ─────────────────────┐
│ ...                                   │
└───────────────────────────────────────┘
```

### Implementação

O filtro ficará no `InternalTimeline.tsx` — o `GanttChart` ganhará uma prop `headerExtra` para aceitar conteúdo adicional no header sem quebrar o `ClientTimeline`.

