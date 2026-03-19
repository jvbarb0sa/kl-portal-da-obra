

## Adicionar criação de etapas da obra

### Problema
Atualmente, ao criar um projeto, apenas uma etapa padrão "Planejamento" é criada automaticamente. Não há como adicionar novas etapas a um projeto existente.

### Solução
Adicionar um botão "Nova Etapa" na aba Etapas do detalhe do projeto, com um dialog para preencher os dados da etapa.

### Arquivos a alterar

| Arquivo | Mudança |
|---|---|
| `src/stores/projectStore.ts` | Adicionar função `addStage()` que insere na array `stages` do mock e emite mudança |
| `src/pages/internal/InternalProjectDetail.tsx` | Adicionar botão "Nova Etapa" na `StagesTab` + dialog com campos: nome, responsável, data início, data fim |
| `src/data/mock.ts` | Exportar `teamMembers` para uso no select de responsável (já exportado) |

### Campos do dialog "Nova Etapa"
- **Nome** (texto obrigatório)
- **Responsável** (select com membros da equipe)
- **Data início** (date input)
- **Data fim** (date input)

A etapa será criada com `status: 'pending'`, `progress: 0`, `order` automático (última posição +1), e o `currentStageId` do projeto será atualizado se for a primeira etapa em andamento.

### Detalhes técnicos

**`addStage` no projectStore:**
```typescript
export function addStage(data: {
  projectId: string;
  name: string;
  leaderId: string;
  startDate: string;
  endDate: string;
}) {
  const existing = stages.filter(s => s.projectId === data.projectId);
  const order = existing.length + 1;
  const newStage: Stage = {
    id: `s${Date.now()}`,
    ...data,
    order,
    status: 'pending',
    memberIds: [],
    progress: 0,
  };
  stages.push(newStage);
  emit();
  return newStage;
}
```

**UI:** Botão "Nova Etapa" no header da `StagesTab`, abrindo dialog com formulário simples. Ao submeter, chama `addStage` e exibe toast de confirmação.

