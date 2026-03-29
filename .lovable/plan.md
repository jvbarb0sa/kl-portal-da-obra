

## Elevar os PageHero do Portal do Cliente — De 5/10 para 9/10

### Problema
Todas as 5 páginas do portal cliente usam o mesmo hero laranja genérico — mesma altura, mesmo gradiente, mesma tipografia. Zero diferenciação visual. Parece template barato.

### Filosofia de design
Cada página é um **contexto operacional diferente** e o hero deve comunicar isso instantaneamente. O padrão Apple/Linear usa: ícone contextual grande + stats como "chips" glassmorphism + hierarquia tipográfica mais forte.

### Solução

**Refatorar `PageHero`** para aceitar um `icon` prop (ReactNode) e renderizar um ícone grande semi-transparente como elemento de identidade visual. Aumentar a altura do hero, melhorar a tipografia e os stat blocks.

#### Mudanças no componente `PageHero.tsx`

1. **Nova prop `icon`** — ícone contextual grande (48px) renderizado à esquerda do título com fundo `white/10` circular
2. **Título maior** — de 20px para 22px, letter-spacing `-0.02em`
3. **Stat blocks** com fundo glassmorphism — `bg-white/[0.12] backdrop-blur-sm rounded-lg px-3 py-2` em vez de texto solto
4. **Padding aumentado** — de `28px 32px` para `32px 36px`
5. **Ícone decorativo de fundo** — ícone da página em 120px, `opacity: 0.04`, posicionado absolute no canto direito como watermark sutil

#### Mudanças por página (stat blocks elevados)

**ClientProjects** — Ícone: `Briefcase`. Stats: "Ativas" e "Progresso médio" dentro de chips glassmorphism separados por divider

**ClientTimeline** — Ícone: `CalendarRange`. Sem stats (página simples), mas adicionar contagem de projetos como chip sutil

**ClientDocuments** — Ícone: `FolderOpen`. Stats: contagem + botão Enviar já existentes, wrappados em chip

**ClientTeam** — Ícone: `Users`. Stats: profissionais + online indicator já existentes, elevados para chips

**ClientCalls** — Ícone: `Phone`. Stats: agendadas + botão Solicitar já existentes, elevados para chips

### Arquivos a editar

1. **`src/components/PageHero.tsx`** — Adicionar prop `icon`, aumentar padding, ícone de fundo decorativo, melhorar tipografia
2. **`src/pages/client/ClientProjects.tsx`** — Passar icon e reformatar stats como chips
3. **`src/pages/client/ClientTimeline.tsx`** — Passar icon
4. **`src/pages/client/ClientDocuments.tsx`** — Passar icon
5. **`src/pages/client/ClientTeam.tsx`** — Passar icon
6. **`src/pages/client/ClientCalls.tsx`** — Passar icon

### Resultado visual esperado

```text
┌──────────────────────────────────────────────────────────────┐
│  ╭──────╮                                                    │
│  │ 📋   │  Minhas Obras                    ┌─────┐ ┌──────┐ │
│  │ 48px │  2 obras vinculadas à sua conta  │  2  │ │ 70%  │ │
│  ╰──────╯                                  │Ativas│ │Progr.│ │
│                                            └─────┘ └──────┘ │
│                                         [Briefcase 120px @4%]│
└──────────────────────────────────────────────────────────────┘
```

Cada hero terá identidade própria pelo ícone, mas mantendo a coesão visual do sistema laranja.

