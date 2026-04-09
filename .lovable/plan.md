

## Plano: Aba "Análise IA" nas Análises Avançadas

### O que será feito

Adicionar uma 5ª aba chamada **"Análise IA"** na página de Análises Avançadas. Ao clicar, o usuário verá um botão para gerar um relatório analítico usando IA (Lovable AI). A IA receberá os dados reais dos projetos (KPIs, IDP/IDC, custos, prazos, progresso) e retornará um diagnóstico completo em texto formatado com markdown — incluindo recomendações, alertas e prioridades.

### Experiência do usuário

1. Usuário clica na aba **"Análise IA"** (ícone Brain/Sparkles)
2. Vê um painel com resumo dos dados que serão enviados e um botão **"Gerar Diagnóstico com IA"**
3. Ao clicar, aparece um loading com animação (shimmer/skeleton)
4. O relatório aparece renderizado em markdown (títulos, listas, badges de risco)
5. Pode regenerar a qualquer momento ou trocar o projeto/período e gerar novamente

### Arquitetura técnica

**1. Edge Function `ai-analytics` (nova)**
- Recebe os dados do portfólio (projetos, custos, progresso, IDP/IDC, prazos)
- Monta um system prompt especializado em gestão de obras e análise de portfólio
- Chama o Lovable AI Gateway (`google/gemini-3-flash-preview`) sem streaming (invoke)
- Retorna o texto do diagnóstico

**2. Componente `AIAnalyticsTab.tsx` (novo)**
- Coleta os dados dos projetos via stores (mesmo cálculo do `AnalyticsInsightsPanel`)
- Monta o payload com métricas calculadas no client
- Chama a edge function via `supabase.functions.invoke`
- Renderiza o resultado com `react-markdown`
- Estados: idle → loading → resultado / erro

**3. Integração em `InternalAnalytics.tsx`**
- Adicionar nova `TabsTrigger` "Análise IA"
- Adicionar `TabsContent` com o componente `AIAnalyticsTab`

### Arquivos afetados
- `supabase/functions/ai-analytics/index.ts` — nova edge function
- `src/components/dashboard/AIAnalyticsTab.tsx` — novo componente
- `src/pages/internal/InternalAnalytics.tsx` — adicionar aba

### Dependências
- `react-markdown` (instalar se não existir)
- `LOVABLE_API_KEY` já está configurado nos secrets

