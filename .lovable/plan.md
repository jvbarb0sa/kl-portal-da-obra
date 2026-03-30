

## Plano: Correção de 10 Bugs Críticos, UX e Visuais

### Diagnóstico

Após análise do código, identifiquei as causas raiz de cada item reportado:

---

### P0 — Críticos

**1. Projetos duplicados**
- **Causa**: O `useRealtimeSync` NÃO escuta as tabelas `projects`, `stages`, `costs` e `clients`. Quando um projeto é criado, o `useAddProject` invalida o cache do React Query, que refetch do Supabase e chama `hydrateProjects()` no DataProvider. Porém, se a invalidação dispara antes do Supabase confirmar o INSERT, ou se dois refetchs ocorrem em sequência, o store pode acumular duplicatas porque `hydrateProjects` faz `projects = [...data]` sem deduplicação.
- **Correção**: Adicionar deduplicação por `id` no `hydrateProjects` (e demais hydrate functions), e incluir `projects`, `stages`, `costs`, `clients` no canal Realtime.

**2. Status não atualiza com 100% de progresso**
- **Causa**: O `checklistStore.toggleChecklistItem` auto-atualiza o status da stage para `completed` quando progress=100, mas NÃO atualiza o `project.status`. O status do projeto é um campo independente, nunca derivado automaticamente do progresso das etapas.
- **Correção**: Quando todas as stages de um projeto atingem `completed`, atualizar automaticamente `project.status` para `completed` (e reverter para `active` se alguma stage voltar).

**3. Cálculo errado de "Itens Pendentes" na Análises**
- **Causa**: O KPI "Itens Pendentes" (linha 72 de InternalAnalytics) conta `costs.filter(c => c.status === 'pending')` — ou seja, custos pendentes, NÃO itens de checklist pendentes. O nome induz erro.
- **Correção**: Renomear para "Custos Pendentes" e adicionar a interpretação correta, ou substituir por um KPI que realmente mostre itens de checklist pendentes.

---

### P1 — Gaps de UI/UX

**4. Cards sem botão de ação (ProjectCard)**
- O `ProjectCard` do portal cliente já tem "Acompanhar obra" (linha 208). Os cards internos na `InternalProjects` têm dropdown com Editar/Excluir mas falta um CTA primário visível.
- **Correção**: Adicionar link "Ver projeto" visível no card mobile da lista interna.

**5. Badges sem contexto**
- Os `StatusBadge` mostram apenas o label ("Em andamento") sem informação adicional como há quanto tempo está nesse status.
- **Correção**: Adicionar tooltip nos badges de status com informação contextual (ex: "Em andamento há 45 dias").

**6. Dashboard financeiro inconsistente**
- O `FinancialSummary` usa `SmartKpiCard` com grid de 6 colunas, mas o dashboard principal (`InternalDashboard`) usa `FinancialChart` com lógica separada e dados diferentes (costs vs installments).
- **Correção**: Alinhar a nomenclatura e formato — o dashboard financeiro do projeto mostra parcelas/recebimentos, enquanto o geral mostra custos. Adicionar label diferenciador claro.

**7. Nomenclatura do switcher confusa**
- O `PortalSwitcher` diz "Ir para Portal do Cliente" / "Ir para Equipe Interna". O termo "Equipe Interna" não é claro.
- **Correção**: Mudar para "Portal Gestão" vs "Portal Cliente" com ícones diferenciados.

---

### P2 — Visuais/Funcionais

**8. Cores de status muito similares no timeline**
- No `UpdateTimeline`, `stage_change` usa `text-primary` (coral) e `update` usa `text-blue-500`. As cores são distintas, mas `document` e `call` (slate/indigo) são muito próximas em dark mode.
- **Correção**: Diferenciar `document` para `amber` e `call` para `violet`, mantendo contraste alto.

**9. Botões desabilitados sem feedback**
- Botões com `disabled` não mostram tooltip explicando por que estão desabilitados.
- **Correção**: Envolver botões desabilitados em `Tooltip` com mensagem explicativa nos principais fluxos (criar parcela sem projeto, enviar mensagem sem conversa).

**10. Chat travando no loading**
- **Causa**: O `useChatData` faz múltiplas queries sequenciais (members → conversations → profiles → messages → unread counts). Se qualquer uma falha silenciosamente ou o usuário não tem conversas, `loading` pode ficar `true` indefinidamente em edge cases.
- **Correção**: Adicionar timeout de segurança e estado de fallback. Garantir que `setLoading(false)` é chamado em todos os paths de erro. Adicionar um `finally` block.

---

### Arquivos a modificar

| Arquivo | Mudança |
|---|---|
| `src/stores/projectStore.ts` | Deduplicação nos hydrate functions |
| `src/hooks/useRealtimeSync.ts` | Adicionar `projects`, `stages`, `costs`, `clients` |
| `src/stores/checklistStore.ts` | Auto-update project status quando todas stages=completed |
| `src/pages/internal/InternalAnalytics.tsx` | Renomear KPI "Itens Pendentes" → "Custos Pendentes" |
| `src/pages/internal/InternalProjects.tsx` | Adicionar CTA "Ver projeto" no card mobile |
| `src/components/StatusBadge.tsx` | Adicionar tooltip contextual |
| `src/components/PortalSwitcher.tsx` | Renomear labels |
| `src/components/UpdateTimeline.tsx` | Ajustar cores de `document` e `call` |
| `src/components/financial/InstallmentsTable.tsx` | Tooltip em botões disabled |
| `src/hooks/useChatData.ts` | Adicionar error handling robusto e timeout |
| `src/components/financial/FinancialSummary.tsx` | Label diferenciador (Parcelas vs Custos) |

