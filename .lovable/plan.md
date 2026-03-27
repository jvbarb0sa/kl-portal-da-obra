

# Plano: Evoluir Dashboard Interno

## Visao geral

Tres evolucoes selecionadas: **Hero personalizado**, **mais KPIs/metricas** e **feed de atividade recente**. O dashboard atual e funcional mas generico — vamos transforma-lo em um centro de comando personalizado.

## 1. Hero personalizado (substituir PageHero)

Substituir o `PageHero` generico por um hero rico similar ao `DashboardHero` do painel do cliente:
- Saudacao com nome do usuario (`Bom dia, Fulano`) usando `useAuth().profile.full_name`
- Subtitle contextual inteligente (prioriza: aprovacoes pendentes > obras em risco > progresso geral)
- Data formatada como label superior (estilo uppercase, 10px)
- Indicador de equipe online usando `usePresence` (ex: "3 profissionais online")
- Mesma estetica do card: borda arredondada, faixa gradiente Navy-Laranja

**Arquivo**: `src/pages/internal/InternalDashboard.tsx` — substituir `<PageHero>` por novo componente `InternalDashboardHero`
**Novo arquivo**: `src/components/dashboard/InternalDashboardHero.tsx`

## 2. Novos KPIs e metricas

Adicionar 2 novos SmartKpiCards ao grid existente (passando de 4 para 6, grid `grid-cols-2 lg:grid-cols-3 xl:grid-cols-6`):

- **Progresso Medio**: media ponderada do progresso de todas as obras ativas, com interpretacao ("67% — dentro do esperado" ou "12% — atencao, obras paradas")
- **Indice de Atraso**: quantidade de projetos com prazo ultrapassado / total ativos, com tom warning se > 0

**Arquivo**: `src/pages/internal/InternalDashboard.tsx` — expandir o bloco de KPIs

## 3. Feed de atividade recente

Criar um painel "Atividade Recente" que exibe os ultimos eventos do sistema, reutilizando a estrutura visual do `DashboardActivityFeed` do portal do cliente:

- Buscar os ultimos 8 registros da tabela `updates` (ja tem RLS configurado)
- Cada item mostra: titulo, nome do projeto, tempo relativo
- Link "Ver tudo" aponta para `/internal/timeline`
- Posicionar abaixo do grafico financeiro, no grid junto com Reunioes (substituindo o bloco de Alertas duplicado que ja aparece no SystemAlertPanel)

**Novo arquivo**: `src/components/dashboard/InternalActivityFeed.tsx`
**Arquivo editado**: `src/pages/internal/InternalDashboard.tsx`

## Resumo de arquivos

| Arquivo | Acao |
|---|---|
| `src/components/dashboard/InternalDashboardHero.tsx` | Criar |
| `src/components/dashboard/InternalActivityFeed.tsx` | Criar |
| `src/pages/internal/InternalDashboard.tsx` | Editar (hero, KPIs, feed) |

## Detalhes tecnicos

- `useAuth()` para nome do usuario e `usePresence()` para equipe online
- `useSupabaseData` ja carrega `updates` — reutilizar dados existentes do store
- Nenhuma migration necessaria — todos os dados ja existem nas tabelas
- Feed usa `relativeTime()` do `src/lib/relativeTime.ts` ja existente
- Responsivo: hero empilha no mobile, KPIs em 2 colunas no mobile / 6 no desktop

