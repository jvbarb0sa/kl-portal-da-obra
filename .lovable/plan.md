

## Plano: Elevar a aba "Análise IA" ao nível premium do sistema

### Problema atual
A aba funciona bem estruturalmente (JSON, cards, badges), mas visualmente está "flat" demais comparada com as outras abas do sistema que usam `SmartKpiCard` com sparklines, `RadialGauge`, `ProgressRing`, tabelas comparativas e o padrão `surface-hero`. Falta a camada de polish que diferencia o KL Control.

### O que muda

**1. Hero de Saúde do Portfólio (topo, pré-resultado)**
Antes de gerar, o CTA atual é simples demais. Transformar em um `surface-hero` com:
- Faixa de KPIs rápidos (4 mini-cards): total de projetos, progresso médio, orçamento total, dias restantes médio — usando o padrão `SmartKpiCard` com ícones e valores `font-mono-data`
- Botão CTA com gradiente sutil e ícone animado (pulse no Sparkles)
- Badge "Powered by KLia" com estilo glass

**2. Resumo Executivo — upgrade visual**
- Adicionar um `RadialGauge` do risco global (calculado client-side a partir dos dados retornados) ao lado do texto
- Layout split: texto à esquerda (65%), gauge + mini-stats à direita (35%)
- Mini-stats: total projetos analisados, alertas críticos count, recomendações count — com ícones coloridos

**3. Cards de Projeto — adicionar `ProgressRing` e sparkline visual**
- Substituir as progress bars simples por um layout mais rico:
  - `ProgressRing` no canto superior direito do card mostrando progresso físico
  - IDP e IDC lado a lado com fundo subtle colorido (pill style) em vez de texto solto
  - Barra comparativa IDP vs IDC: duas barras horizontais side-by-side com cores contrastantes
  - Footer do card: mini-row com ícones para "Progresso" e "Orçamento" em estilo compacto

**4. Alertas Críticos — timeline visual**
- Trocar a lista flat por um estilo timeline com connector vertical (linha pontilhada entre items)
- Cada item ganha um dot colorido no conector (vermelho) + timestamp-style layout
- Hover eleva o card

**5. Recomendações — cards individuais em grid (não lista)**
- Grid `grid-cols-1 md:grid-cols-2` de cards com:
  - Número grande no canto (01, 02, 03...)
  - Badge de prioridade + prazo em row
  - Texto da ação como body
  - Borda lateral colorida por prioridade (verde/amarelo/vermelho)

**6. Tendências — upgrade para card com ícone decorativo**
- Adicionar uma mini ilustração/ícone decorativo grande (opacity 5%) no background do card
- Separar o texto em bullet points se contiver múltiplas frases (split por ". ")

**7. Loading skeleton — refletir nova estrutura**
- Skeleton com hero + grid de cards + timeline, não blocos genéricos
- Shimmer effect via `animate-pulse` com gradiente

**8. Timestamp e metadata**
- Adicionar no footer do resultado: "Gerado em DD/MM/YYYY às HH:MM" + "Tempo de análise: Xs"
- Botão "Regenerar" inline no footer

### Arquivos afetados
- `src/components/dashboard/AIAnalyticsTab.tsx` — redesign completo da renderização (reutilizando `RadialGauge`, `ProgressRing` existentes)

### Sem mudanças na Edge Function
A estrutura JSON retornada já é suficiente. Toda a melhoria é client-side.

