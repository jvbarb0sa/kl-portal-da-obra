

## Plano: Tornar Todos os Botões Funcionais (End-to-End)

### Problema

Vários botões na aplicação são decorativos e não fazem nada ao clicar:

1. **"Novo Projeto"** em `/internal/projects` — sem onClick
2. **"Solicitar Chamada"** em `/client/calls` e `/client/projects/:id` — sem onClick
3. **"Enviar" comentário** em `/client/projects/:id` — sem lógica de submit
4. **"Redefinir" senha** no Login — sem ação

### Abordagem

Criar um **store reativo** (mesmo padrão do `checklistStore`) para dados mutáveis (projetos, chamadas, comentários). Usar **Dialogs** existentes para formulários.

### Implementação

#### 1. Criar `src/stores/projectStore.ts`

Store reativo com `useSyncExternalStore` que wrapa os dados do mock e permite adicionar:
- Projetos novos (`addProject`)
- Chamadas novas (`addCall`)
- Comentários em updates (`addComment`)

Exportar hooks: `useProjectStore`, `getProjects`, `getCalls`, `getComments`.

#### 2. `src/pages/internal/InternalProjects.tsx` — Dialog "Novo Projeto"

Adicionar Dialog com formulário:
- Nome do projeto
- Cliente (Select com clientes existentes)
- Descrição
- Endereço
- Data início / Prazo
- Orçamento
- Status inicial (Select)

Ao salvar: `addProject(...)` → toast de sucesso → fecha dialog → projeto aparece na lista.

#### 3. `src/pages/client/ClientCalls.tsx` — Dialog "Solicitar Chamada"

Dialog com:
- Título da chamada
- Projeto (Select)
- Data/hora
- Notas/pauta

Ao salvar: `addCall(...)` → toast → aparece na lista de agendadas.

#### 4. `src/pages/client/ClientProjectDetail.tsx` — Funcionalidades

- **Comentário**: ao clicar "Enviar", adiciona comentário ao timeline via store → toast → limpa textarea
- **"Solicitar Chamada"** na tab Chamadas: mesmo dialog de chamada

#### 5. `src/pages/Login.tsx` — "Redefinir senha"

Abrir dialog simples com campo de email e botão "Enviar link". Toast de confirmação.

#### 6. Atualizar consumidores

- `InternalProjects`, `InternalDashboard`, `InternalProjectDetail`, `ClientProjects`, `ClientCalls`, `ClientProjectDetail`, `ClientDocuments` — trocar imports de `projects`/`calls`/`comments` do mock estático para o store reativo.

### Componentes reutilizados

Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Input, Label, Select, Button, Textarea, useToast. Nenhum componente novo.

### Arquivos editados

- `src/stores/projectStore.ts` (novo)
- `src/pages/internal/InternalProjects.tsx`
- `src/pages/client/ClientCalls.tsx`
- `src/pages/client/ClientProjectDetail.tsx`
- `src/pages/Login.tsx`
- `src/pages/internal/InternalDashboard.tsx` (usar store)
- `src/pages/internal/InternalProjectDetail.tsx` (usar store)
- `src/pages/internal/InternalCosts.tsx` (usar store)
- `src/pages/client/ClientProjects.tsx` (usar store)
- `src/pages/client/ClientDocuments.tsx` (usar store)

