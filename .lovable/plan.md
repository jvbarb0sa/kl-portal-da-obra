## Objetivo

Identificar gargalos reais (não palpites) nas 3 telas mais pesadas e corrigir o componente culpado direto no código — sem refatoração ampla.

## Escopo (telas-alvo)

1. `/internal/dashboard` — KPIs + S-curve + mapa + atividade simultâneos
2. `/internal/projects/:id` (aba **Gantt**) — render denso + scroll horizontal
3. `/internal/chat` — listas, realtime, áudio

## Protocolo por tela

Para cada uma:

1. **Baseline** — `browser--navigate_to_sandbox` + `browser--performance_profile`. Coletar: long tasks, JS heap, DOM nodes, layout count, script duration.
2. **CPU profile** — `browser--start_profiling` → reproduzir interação típica (scroll, abrir aba, enviar msg) → `browser--stop_profiling`. Identificar top funções por self-time.
3. **Diagnóstico** — mapear nome de função → arquivo no projeto (`rg`/lsp). Causa típica esperada: re-renders sem memo, listas não virtualizadas, cálculos pesados em render, subscriptions duplicadas, imagens sem dimensão.
4. **Correção cirúrgica** — só no componente culpado. Padrões permitidos:
   - `useMemo`/`useCallback` em cálculos derivados pesados
   - `React.memo` em filhos que re-renderizam à toa
   - virtualização (`@tanstack/react-virtual` se já no projeto; senão, propor antes)
   - extração de subcomponentes pra isolar render
   - debounce de inputs/scroll handlers
   - `requestIdleCallback` / `startTransition` em updates não-críticos
   - lazy import de gráficos/mapas se não estiverem no fold inicial
5. **Validação** — re-rodar `performance_profile` e profiling. Critério de sucesso: redução mensurável (ex: long tasks > 50ms reduzidos, INP < 200ms, script duration −20%+). Se não bater, reverter e tentar outra hipótese.

## Critérios e limites

- **Sem redesign.** Mantém Anti-AI, vocabulário cliente, DS travado.
- **Sem mudar lógica de negócio.** Apenas perf (memoização, virtualização, lazy, debounce).
- **Uma tela por vez** com diff antes/depois reportado ao usuário antes de seguir pra próxima.
- **Pré-requisito:** você precisa estar **logado no preview** (a sessão é compartilhada com a ferramenta de browser). Se cair em `/login`, eu paro e te aviso.

## Pergunta única antes de começar

**Por qual tela começar?** Sugestão: `/internal/dashboard` (maior surface, ganho mais visível). Posso também começar pela que você mais sente lentidão no dia a dia — me diga se for outra.

## Entregável por tela

- Resumo: top 3 funções culpadas + arquivo
- Patch aplicado (lista de arquivos tocados)
- Métrica antes/depois (long tasks, script duration, DOM nodes)
