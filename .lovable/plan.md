

## Plano: Criar página Timeline para o Portal do Cliente

### O que será feito
Adicionar uma página de Timeline (Gantt) no portal do cliente, mostrando apenas os projetos do cliente logado (mock: Ricardo Almeida, `c1`), com o mesmo visual do timeline interno.

### Alterações

1. **Criar `src/pages/client/ClientTimeline.tsx`**
   - Baseado no `InternalTimeline.tsx`, mas filtrando `projects` por `clientId === 'c1'`
   - Título adaptado: "Cronograma" / "Acompanhe o andamento das suas obras"
   - Remove informações internas (bloqueado da legenda, se preferir manter simples)
   - Mesmo layout Gantt com barras de projeto e etapas

2. **Atualizar `src/App.tsx`**
   - Importar `ClientTimeline`
   - Adicionar rota `<Route path="timeline" element={<ClientTimeline />} />` dentro do bloco `/client`

3. **Atualizar `src/layouts/ClientLayout.tsx`**
   - Adicionar item de navegação "Cronograma" com ícone `CalendarDays` entre "Obras" e "Documentos"

