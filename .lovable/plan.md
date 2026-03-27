

# Plano: Padronizar PageHero em todas as paginas internas

## Problema
Cada pagina interna tem um header diferente: algumas usam `<h1>` solto, outras tem tamanhos diferentes, e apenas Equipe usa o componente `PageHero`. Nao ha consistencia visual.

## Solucao
Substituir todos os headers manuais pelo componente `PageHero` (card branco com faixa gradiente Navy-Laranja) em 8 paginas internas. O Chat fica de fora.

## Alteracoes por arquivo

### 1. `InternalDashboard.tsx` (linha ~200-203)
- Substituir a data solta por `PageHero` com title="Dashboard" e subtitle com a data formatizada
- Manter a data como subtitle do hero

### 2. `InternalProjects.tsx` (linha ~108-120)
- Substituir o bloco `<div>` com `<h1>Projetos</h1>` por `<PageHero title="Projetos" subtitle="X projetos cadastrados">`
- Mover o botao "Novo Projeto" para dentro do `children` do PageHero

### 3. `InternalCosts.tsx` (linha ~152-168)
- Substituir header manual por `<PageHero title="Custos e Compras" subtitle="Controle financeiro consolidado">`
- Mover botao "Exportar CSV" para children do PageHero

### 4. `InternalTeam.tsx` — ja usa PageHero, nenhuma alteracao

### 5. `InternalTimeline.tsx` (linha ~45-52)
- Envolver o GanttChart com um wrapper que tem o PageHero no topo
- `<PageHero title="Timeline" subtitle="Visao geral dos cronogramas">` com o select de filtro como children
- Remover title/subtitle do GanttChart (usar `hideHeader`)

### 6. `InternalUsers.tsx` (linha ~115-128)
- Substituir `<h1>Gestao de Usuarios</h1>` por `<PageHero title="Gestao de Usuarios" subtitle="X usuarios cadastrados">`
- Mover botao "Convidar Usuario" para children

### 7. `InternalClients.tsx` (linha ~75-87)
- Substituir header manual por `<PageHero title="Gestao de Empresas" subtitle="X empresas cadastradas">`
- Mover botao "Nova Empresa" para children

### 8. `InternalAnalytics.tsx` (linha ~81-88)
- Substituir header manual por `<PageHero title="Analises Avancadas" subtitle="Painel analitico operacional...">`
- Mover select de projeto para children

## Resumo tecnico
- Componente `PageHero` ja existe e nao precisa de alteracao
- Apenas imports e substituicao de JSX em 7 arquivos (Equipe ja esta pronta)
- Nenhuma migration necessaria

