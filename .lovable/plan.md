

## Melhorias para a Página Financeira da Obra

Após análise completa da página atual, identifiquei melhorias organizadas por impacto:

---

### Estrutura Atual

A página tem 5 seções empilhadas verticalmente:
1. PageHero (título genérico)
2. FinancialSummary (6 KPI cards em grid)
3. RiskScoreCard
4. InstallmentsTable (tabela + wizards)
5. ReceivablesChart (gráfico de área)
6. PaymentTimeline (lista de pagamentos)

### Problemas Identificados

1. **Hero desperdiçado** — O PageHero ocupa espaço sem agregar valor; o breadcrumb já dá contexto suficiente
2. **KPIs redundantes com o Gateway** — O FinancialSummary repete informações que o FinancialGateway já mostra (recebido, pendente, vencidas)
3. **Sem visão executiva rápida** — Não existe um "resumo de saúde" consolidado no topo; o usuário precisa ler 6 cards + risk score separadamente
4. **Tabela de parcelas sem indicador de progresso global** — Não mostra uma barra de quanto do contrato já foi recebido
5. **Chart e Timeline isolados** — Gráfico e histórico ficam separados, sem conexão visual
6. **Sem ação rápida no topo** — Os botões "Nova Parcela" e "Importar" ficam escondidos dentro da tabela
7. **Mobile**: 6 KPI cards em grid fica apertado

---

### Plano de Melhorias

#### 1. Substituir PageHero + FinancialSummary por um "Financial Hero" compacto
- Eliminar o `PageHero` genérico
- Criar um hero financeiro com: valor recebido / valor contratual, barra de progresso, e 3 métricas inline (vencidas, próximo vencimento, orçamento)
- Mover os botões "Nova Parcela" e "Importar" para o canto superior direito do hero
- Manter os alertas de bloqueio operacional integrados

**Arquivo**: `src/pages/internal/InternalProjectFinancial.tsx` — remover PageHero e FinancialSummary, criar novo componente `FinancialHero`

#### 2. Integrar RiskScore como chip/badge no hero
- Em vez de um card separado, mostrar o nível de risco (Baixo/Médio/Alto) como um badge clicável no hero
- Ao clicar, expandir os fatores de risco em um collapsible abaixo
- Reduz scroll e dá contexto imediato

**Arquivo**: Novo componente `FinancialHero.tsx` que incorpora a lógica de risk

#### 3. Melhorar a tabela de parcelas
- Adicionar uma mini progress bar no header da tabela mostrando progresso total (parcelas pagas / total)
- No mobile, converter para cards ao invés de tabela horizontal

**Arquivo**: `src/components/financial/InstallmentsTable.tsx`

#### 4. Layout em 2 colunas para Chart + Timeline (desktop)
- No desktop, colocar ReceivablesChart e PaymentTimeline lado a lado (60/40)
- No mobile, manter empilhado

**Arquivo**: `src/pages/internal/InternalProjectFinancial.tsx`

#### 5. Empty state melhorado
- Quando não há parcelas, mostrar um onboarding state com 3 opções: "Criar parcela", "Importar planilha", "Usar template"
- Mais convidativo que o empty state atual

**Arquivo**: `src/pages/internal/InternalProjectFinancial.tsx`

---

### Arquivos a criar/modificar

| Arquivo | Ação |
|---|---|
| `src/components/financial/FinancialHero.tsx` | Criar — hero compacto com métricas, risk badge, CTAs |
| `src/pages/internal/InternalProjectFinancial.tsx` | Refatorar layout — remover PageHero/FinancialSummary, adicionar FinancialHero, layout 2 colunas |
| `src/components/financial/InstallmentsTable.tsx` | Adicionar progress bar no header, melhorar mobile |
| `src/components/financial/FinancialSummary.tsx` | Manter mas não usar na página (pode ser útil em outros contextos) |

