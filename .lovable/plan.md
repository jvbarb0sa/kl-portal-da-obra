

## Plano: Timeline do Projeto como Accordion Colapsavel

### Problema
A seção "Timeline do Projeto" ocupa muito espaço vertical quando tem muitas entradas (12+ items), empurrando o conteudo importante (tabs de Etapas, Custos, etc.) para muito abaixo.

### Solucao
Transformar o bloco "Timeline do Projeto" em um accordion colapsavel usando o componente `Collapsible` ja existente no projeto (`@radix-ui/react-collapsible`). O accordion comeca **aberto por padrao** mas pode ser fechado pelo usuario com um clique no header.

### Mudancas

**1. `src/pages/internal/InternalProjectDetail.tsx`**
- Envolver o bloco da Timeline com `Collapsible`, `CollapsibleTrigger` e `CollapsibleContent`
- Header clicavel com icone de seta (ChevronDown) que rotaciona ao abrir/fechar
- Mostrar um resumo compacto quando fechado (ex: "12 atualizacoes") ao lado do titulo
- Estado inicial: aberto

**2. `src/pages/client/ClientProjectDetail.tsx`**
- Aplicar o mesmo padrao accordion na secao "Atualizacoes" do portal do cliente
- Manter consistencia visual entre os dois portais

### Detalhes tecnicos
- Usar `Collapsible` de `@radix-ui/react-collapsible` (ja importado em `src/components/ui/collapsible.tsx`)
- Estado controlado via `useState` com `defaultOpen={true}`
- Animacao de rotacao no chevron via classe `transition-transform` + `rotate-180`
- Badge com contagem de entries ao lado do titulo para contexto rapido mesmo quando fechado

