

## Plano: Onboarding do Painel Interno

Criar um componente `InternalOnboarding` seguindo o mesmo padrão do `ClientOnboarding`, com steps focados nas funcionalidades da equipe interna.

### Arquivos

1. **Criar `src/components/InternalOnboarding.tsx`**
   - Mesmo padrão visual do `ClientOnboarding` (modal com overlay, dots, botões)
   - localStorage key: `internal-onboarding-done`
   - 5 steps:

   | Step | Ícones | Título | Descrição |
   |------|--------|--------|-----------|
   | 1 | Sparkles | Bem-vindo ao Painel Interno | Gerencie projetos, equipe e custos em um só lugar. |
   | 2 | LayoutDashboard | Dashboard | Visão geral com KPIs, alertas de risco e próximas reuniões. |
   | 3 | FolderKanban + DollarSign | Projetos & Custos | Acompanhe o progresso das obras e controle orçamentos e despesas. |
   | 4 | Users + GanttChart | Equipe & Timeline | Gerencie sua equipe, atribua etapas e visualize o cronograma geral. |
   | 5 | Rocket | Tudo pronto! | CTA para começar a operar. |

2. **Editar `src/layouts/InternalLayout.tsx`**
   - Importar e renderizar `<InternalOnboarding />` dentro do `InternalLayout`, ao lado do conteúdo principal.

