

## Plano: Redesign completo da aba "Análise IA" — de texto corrido para interface visual premium

### Problema
Atualmente o diagnóstico IA retorna markdown puro renderizado como texto corrido. Fica feio, sem hierarquia visual, sem cards, sem indicadores coloridos — completamente fora do padrão das outras abas (Performance, Curva S, etc).

### Solução
Transformar a resposta da IA de markdown livre para **JSON estruturado** (via tool calling), e renderizar cada seção como componentes visuais dedicados com cards, badges de risco, indicadores coloridos e animações staggered.

### Arquitetura

**1. Edge Function `ai-analytics` — retornar JSON estruturado (não markdown)**

Usar tool calling para forçar a IA a retornar um objeto com estrutura fixa:

```text
{
  resumoExecutivo: string,
  projetos: [{
    nome: string,
    idp: number,
    idpStatus: "adiantado" | "no_prazo" | "atrasado",
    idc: number,
    idcStatus: "eficiente" | "no_limite" | "ineficiente",
    risco: "baixo" | "medio" | "alto",
    analise: string,
    progressoFisico: string,
    orcamentoConsumido: string
  }],
  alertasCriticos: [{ titulo: string, descricao: string, projeto: string }],
  recomendacoes: [{ acao: string, prazo: string, prioridade: "alta" | "media" | "baixa" }],
  tendencias: string
}
```

**2. Componente `AIAnalyticsTab.tsx` — redesign completo**

Substituir o `ReactMarkdown` por seções visuais dedicadas:

- **Resumo Executivo** — card hero com ícone Brain, texto em destaque, badge "Gerado por IA"
- **Diagnóstico por Projeto** — grid de cards (padrão `SmartKpiCard`/`panel`) com:
  - Nome do projeto em header
  - IDP e IDC como valores grandes `font-mono-data` com cores semânticas (verde/amarelo/vermelho)
  - Badge de risco (pill colorida: Baixo/Médio/Alto)
  - Texto de análise em `text-muted-foreground`
  - Barras de progresso para progresso físico e orçamento consumido
- **Alertas Críticos** — lista com ícone `AlertTriangle`, borda lateral colorida `border-l-destructive`, fundo `bg-destructive/5`
- **Recomendações** — lista numerada com badges de prioridade, prazos em `font-mono-data`
- **Tendências** — card com ícone TrendingUp, texto formatado

Cada seção com `motion.div` staggered (delay incremental), hover sutil, e padrão visual idêntico ao `AnalyticsInsightsPanel`.

**3. Manter o CTA e estados (loading/error) atuais** — já estão bons, apenas ajustar o loading skeleton para refletir a nova estrutura (skeleton de cards em grid).

### Arquivos afetados
- `supabase/functions/ai-analytics/index.ts` — trocar prompt markdown por tool calling com schema JSON
- `src/components/dashboard/AIAnalyticsTab.tsx` — redesign completo da renderização
- Remover dependência `react-markdown` (não será mais necessária se não usada em outro lugar)

### Resultado
A aba "Análise IA" terá a mesma qualidade visual das abas Performance e Visão Geral: cards estruturados, indicadores coloridos, badges semânticos, animações — uma experiência premium, não um dump de texto.

