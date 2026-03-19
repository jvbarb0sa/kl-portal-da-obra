

## Adicionar lançamento de custos e solicitação de chamada no painel interno

### Contexto
O `ClientProjectDetail` já tem botão "Solicitar Chamada" com dialog completo. O `InternalProjectDetail` tem as tabs de Custos e Chamadas mas **sem ações** — apenas exibe dados. Precisamos espelhar a funcionalidade.

### Mudanças

**1. `src/stores/projectStore.ts`** — Adicionar função `addCost`
- Nova mutation que cria um `Cost` com os campos: projectId, description, amount, category, date, status (default `pending`), vendor (opcional)
- Segue o mesmo padrão de `addCall`, `addDocument`, etc.

**2. `src/pages/internal/InternalProjectDetail.tsx`** — Adicionar dialogs de ação

**CostsTab** — Botão "Novo Custo" + Dialog:
- Campos: Descrição, Valor (R$), Categoria (select: material/labor/equipment/subcontract/other), Fornecedor (opcional), Data, Status (select: pending/approved/paid)
- Botão no header da tab, ao lado do total
- Chama `addCost` do store

**CallsTab** — Botão "Agendar Chamada" + Dialog:
- Mesma estrutura do dialog do cliente: Título, Data, Horário, Notas
- Botão no header da tab (acima da lista)
- Chama `addCall` do store (já existe)

### Padrão visual
- Mesmo padrão de dialogs já existente (upload de documento, nova etapa): `Dialog` + `DialogContent` + formulário + `DialogFooter`
- Botões com ícone `Plus` + texto, `size="sm"`
- Labels em português, consistente com o resto

