# Fase 1 — Central de Sinais + Próxima Ação

Antes de tentar as 20 ideias, executo o salto que você mesmo priorizou: **transformar o bloco "Inteligência Operacional" do dashboard interno em uma Central de Sinais real, com Próxima Ação por sinal**. É o que muda a percepção de "painel" para "sistema que empurra a operação".

Reuso o que já existe (`OperationalIntelligence.tsx`, stores, hooks) — não recriar do zero.

## O que muda conceitualmente

Hoje: 3 agentes mostram contagem agregada por domínio.
Depois: Central de Sinais lista **sinais individuais e acionáveis**, cada um com impacto e próxima ação. Os "agentes" viram só categorias de filtro.

```
┌─ Central de Sinais ───────────── 12 sinais · 3 críticos ─┐
│ [Todos] [Críticos] [Projetos] [Aprovações] [Comunicação] │
├──────────────────────────────────────────────────────────┤
│ ● CRÍTICO  Lótus Tower sem atualização há 9 dias         │
│   Impacto: cliente sem visibilidade                      │
│   → Próxima ação: publicar update  [Abrir projeto]       │
├──────────────────────────────────────────────────────────┤
│ ● ATENÇÃO  Aprovação "Layout fachada" parada há 4 dias   │
│   Impacto: bloqueia início da etapa de execução          │
│   → Próxima ação: cobrar cliente   [Abrir aprovação]     │
└──────────────────────────────────────────────────────────┘
```

## Escopo desta fase (só isso)

1. **Motor de sinais** (`src/lib/operationalSignals.ts`)
   - Função pura que recebe stores/queries e devolve `Signal[]` tipado.
   - 6 detectores iniciais, todos baseados em dados que já existem:
     - projeto sem atualização >7d (crítico >14d)
     - projeto com prazo ultrapassado
     - etapa bloqueada
     - aprovação pendente >3d
     - mensagem não lida com menção
     - parcela vencida não paga (interno)
   - Cada Signal tem: `id, severity, category, title, impact, nextAction, href, detectedAt, entityRef`.

2. **Componente `SignalsCenter`** substitui o atual `OperationalIntelligence` no dashboard interno.
   - Header com total + contagem por severidade.
   - Chips de filtro por categoria + severidade.
   - Lista densa (linhas, não cards inflados) — referência Linear/Vercel, respeitando Anti-AI UI Rules.
   - Empty state honesto quando não há sinais ("Operação sem gargalos detectados").
   - Limite visual de 8 sinais com "ver todos" → leva a `/internal/signals` (rota nova, mesma lista sem corte).

3. **"Próxima Ação" inline**, não em IA generativa
   - Mapeada deterministicamente por tipo de sinal (sem chamada de modelo nesta fase).
   - Botão leva direto à tela/ação correspondente com deep link já existente.

4. **Não faço nesta fase** (fica para fases seguintes que você listou):
   - Radar de risco composto, Memória Operacional, Modo Hoje/Reunião, SLA, Resumo Executivo, Inbox Operacional, Saúde do Projeto. Cada um vira um plano próprio.
   - Nada de novo schema no banco. Tudo derivado de dados existentes.

## Detalhes técnicos

- **Arquivos novos**
  - `src/lib/operationalSignals.ts` — tipos `Signal`, `SignalSeverity`, `SignalCategory`, detectores puros.
  - `src/hooks/useOperationalSignals.ts` — combina stores + queries (`useProjectStore`, `usePendingApprovalsCount`, `useChatUnreadCount`, installments) e memoiza `Signal[]`.
  - `src/components/dashboard/SignalsCenter.tsx` — UI nova, densa, com filtros locais.
  - `src/pages/internal/InternalSignals.tsx` + rota `/internal/signals` em `App.tsx`.
- **Arquivos editados**
  - `src/pages/internal/InternalDashboard.tsx` — troca `<OperationalIntelligence />` por `<SignalsCenter />`.
  - `OperationalIntelligence.tsx` mantido por ora (pode ser removido depois que confirmar).
- **Sem migração de banco, sem edge function, sem secret.**
- Respeita: border-radius 6px, `font-mono-data` em números, tokens semânticos, sem gradiente/glass, lucide-react, dialogs (não drawers).

## Pergunta antes de executar

Confirma que quer começar exatamente por **Central de Sinais + Próxima Ação** (substituindo o bloco atual)? Se sim, executo só essa fase e paramos para revisar antes de Inbox Operacional / Saúde do Projeto.
