

## Plano: Onboarding Completo do Portal do Cliente

Criar uma experiência de onboarding multi-step que guia o cliente na primeira vez que acessa o portal, explicando cada seção e funcionalidade disponível.

### Conceito de Product Design

O onboarding será um **modal fullscreen com stepper** — limpo, editorial, consistente com o design system existente (IBM Plex, tons neutros, accent laranja). Será composto por 5 steps:

```text
┌─────────────────────────────────────────────────┐
│                                                 │
│   [ilustração/ícone]                            │
│                                                 │
│   Bem-vindo ao Portal da Obra                   │
│   Acompanhe cada etapa do seu projeto.          │
│                                                 │
│   ● ○ ○ ○ ○        [Próximo →]                  │
│   Pular onboarding                              │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Steps:**
1. **Boas-vindas** — "Bem-vindo, Ricardo" + breve introdução ao portal
2. **Obras** — Explica o painel de projetos, progresso por etapas, status
3. **Cronograma & Documentos** — Como acompanhar prazos e acessar arquivos
4. **Técnicos & Chamadas** — Conheça a equipe e agende reuniões
5. **Tudo pronto!** — CTA para começar a explorar

### Arquivos a criar/editar

1. **Criar `src/components/ClientOnboarding.tsx`**
   - Modal fullscreen com overlay escuro semitransparente
   - Stepper visual com dots indicadores de progresso
   - Cada step com ícone grande (lucide-react), título, descrição e ilustração contextual
   - Botões "Próximo", "Anterior", "Pular"
   - Animação de transição suave entre steps (CSS transitions)
   - Ao concluir ou pular, salva flag em `localStorage` (`client-onboarding-done`)
   - Não exibe novamente se flag existe

2. **Editar `src/layouts/ClientLayout.tsx`**
   - Importar e renderizar `<ClientOnboarding />` dentro do layout
   - Componente se auto-gerencia (lê localStorage, decide se mostra)

### Detalhes de design por step

| Step | Ícone | Título | Descrição |
|------|-------|--------|-----------|
| 1 | Sparkles | Bem-vindo ao Hub da Obra | Aqui você acompanha tudo sobre seus projetos em tempo real. |
| 2 | FolderKanban | Suas Obras | Veja o progresso de cada etapa, status e prazos dos seus projetos. |
| 3 | CalendarDays + FileText | Cronograma & Documentos | Acompanhe o cronograma detalhado e acesse todos os documentos do projeto. |
| 4 | Users + Phone | Equipe & Chamadas | Conheça os técnicos responsáveis e agende chamadas diretamente. |
| 5 | Rocket | Tudo pronto! | Você está pronto para acompanhar suas obras. Vamos começar! |

### Estilo visual
- Fundo do modal: `bg-card` com `rounded-2xl`, `shadow-2xl`, centralizado
- Overlay: `bg-black/60 backdrop-blur-sm`
- Ícones em círculo com fundo `primary/10` e cor `primary`
- Dots do stepper: `bg-primary` ativo, `bg-muted` inativo
- Transições com `opacity` e `transform` para slide suave
- Botão principal com estilo `primary`, botão "Pular" como `ghost`
- Tamanho do modal: `max-w-lg` para manter foco e legibilidade

