

## Plano: Adicionar página "Técnicos" ao Portal do Cliente

O usuário quer uma seção no portal do cliente que mostre as pessoas responsáveis envolvidas nos seus projetos — não é um filtro de documentos técnicos.

### O que será feito

**1. Nova página `src/pages/client/ClientTeam.tsx`**
- Lista os membros da equipe envolvidos nos projetos do cliente (c1)
- Para cada membro, mostra: nome, cargo, iniciais (avatar pattern existente), e as etapas/projetos em que está atuando
- Usa o mesmo padrão visual do `InternalTeam.tsx` (cards com panel, iniciais em avatar quadrado, lista de etapas atribuídas com StatusBadge)
- Filtra apenas membros que são líderes ou participantes de etapas dos projetos do cliente

**2. Rota em `src/App.tsx`**
- Adicionar `<Route path="team" element={<ClientTeam />} />`

**3. Nav item em `src/layouts/ClientLayout.tsx`**
- Adicionar item "Técnicos" com ícone `Users` entre Documentos e Chamadas

**4. Correção no `ClientDocuments.tsx`**
- Renomear label "Técnicos" → "Projetos Técnicos" ou simplesmente manter como está (já que o filtro é por tipo de documento `technical`). A ambiguidade desaparece com a nova página dedicada.

### O que NÃO muda
- Nenhum componente existente é alterado visualmente
- Padrão de cards do InternalTeam é reutilizado (grid 3 colunas, panel, iniciais, etapas)
- Layout, tipografia, espaçamento — tudo mantido

