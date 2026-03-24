

## Redesign: Alert Panel + Next Action Block

### Problema
Os dois componentes no topo do dashboard — o painel de alertas amarelo e o bloco "Próxima Ação Recomendada" — têm cara de template genérico de IA:
- Fundo amarelo translúcido com borda esquerda grossa = padrão de alerta bootstrap
- Borda tracejada (dashed) no bloco de ação = visual de placeholder/wireframe
- Labels uppercase gritantes ("ATENÇÃO NECESSÁRIA", "PRÓXIMA AÇÃO RECOMENDADA")
- Ícone `Zap` decorativo sem função real
- Dois blocos separados ocupando espaço vertical desnecessário

### Nova Direção: "Command Strip"

Fundir os dois conceitos em uma única faixa de comando compacta e sofisticada, sem backgrounds coloridos chamativos.

**Painel de Alertas** — em vez de um bloco amarelo com borda, cada alerta vira uma linha horizontal discreta dentro de um container limpo (fundo card, borda sutil). Sem background colorido. A severidade é indicada por um pequeno dot de cor + tipografia bold. O header "Atenção necessária" some — os alertas falam por si.

**Estado OK** — em vez do bloco verde, apenas uma linha sutil com um checkmark e texto em muted. Minimalismo total.

**Next Action** — em vez de bloco separado com borda dashed, vira a **primeira linha** do painel de alertas, visualmente diferenciada por uma seta e peso tipográfico maior. Sem ícone Zap, sem label "PRÓXIMA AÇÃO RECOMENDADA". A ação é óbvia pelo contexto.

### Mudanças Técnicas

#### `src/components/dashboard/SystemAlertPanel.tsx`
- Remover fundo amarelo/verde, border-l grossa
- Container: `panel` class (card branco com borda sutil)
- Cada alerta: linha com `flex items-center`, dot colorido de 6px, texto em foreground (não amber)
- Ação: botão-link discreto à direita, sem ArrowRight
- Estado OK: linha única, super discreta, sem fundo verde

#### `src/components/dashboard/NextActionBlock.tsx`
- Remover borda dashed, bg-accent, ícone Zap
- Transformar em linha dentro do mesmo container visual dos alertas
- Usar apenas tipografia e um chevron sutil para indicar clicabilidade
- Fundo: hover sutil no card, sem background permanente

#### `src/pages/internal/InternalDashboard.tsx`
- Combinar `SystemAlertPanel` e `NextActionBlock` em um único bloco visual
- Ou manter componentes separados mas com visual unificado (sem gap entre eles)

### Arquivos modificados
- `src/components/dashboard/SystemAlertPanel.tsx`
- `src/components/dashboard/NextActionBlock.tsx`
- `src/pages/internal/InternalDashboard.tsx` (ajuste de layout/spacing)

