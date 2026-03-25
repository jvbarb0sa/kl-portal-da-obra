

## Redesign completo da página "Custos e Compras"

Transformar a página atual de uma listagem simples em um **painel financeiro operacional premium**, com visão global consolidada, filtros refinados e experiência mobile de alto nível.

---

### Mudanças

**1. Hero Block — Painel financeiro global (novo)**
- Adicionar no topo um bloco com 4 KPIs consolidados: **Total Geral**, **Pendente**, **Aprovado**, **Pago** — somando todos os projetos
- Barra de progresso visual mostrando a proporção Pago / Aprovado / Pendente (stacked bar horizontal com cores semânticas)
- Contador de custos total e projetos com custos

**2. Barra de ações e filtros redesenhada**
- Consolidar filtros em uma única linha horizontal com chips toggle (status + categoria juntos)
- Adicionar campo de busca por texto (descrição ou fornecedor) com ícone Search
- Botão "Exportar CSV" alinhado à direita no header
- Contador de resultados dinâmico ("12 custos em 3 projetos")
- Botão "Limpar filtros" aparece inline quando há filtros ativos

**3. Cards de projeto com visual premium**
- Header do projeto com badge de status colorido e barra de consumo orçamentário (progress bar: gasto/orçamento)
- Percentual de consumo com cor semântica (verde <50%, amarelo 50-80%, vermelho >80%)
- Mini-resumo Pendente/Aprovado/Pago com indicadores visuais (dot colorido + valor)
- Link para o detalhe do projeto

**4. Tabela desktop refinada**
- Linhas com hover elevado (shadow sutil)
- Badge colorido para categoria (cores distintas por tipo)
- Badge colorido para status (amarelo pendente, azul aprovado, verde pago) em vez de dropdown nu
- Coluna de valor com alinhamento right e peso visual forte
- Ações rápidas visíveis no hover (editar, excluir)

**5. Mobile — cards operacionais**
- Card com layout vertical mais respirado
- Badge de status colorido visível
- Badge de categoria como chip
- Swipe hint visual ou área de toque clara para editar
- Separação visual mais forte entre cards

**6. Empty state aprimorado**
- Ilustração/ícone maior e mais expressivo
- Texto contextual baseado nos filtros ativos

### Arquivos modificados
- `src/pages/internal/InternalCosts.tsx` — redesign completo da página
- `src/components/CostStatusSelect.tsx` — possível ajuste visual nos badges

### Padrões seguidos
- Design tokens existentes (status-active, status-cooling, status-error, primary)
- `formatCurrency` para todos os valores
- `font-display` para títulos, `font-mono-data` para valores numéricos
- Animações staggered fade-in consistentes com o resto do sistema
- Responsividade mobile-first com `useIsMobile()`

