

## Upgrade Visual dos Cards de Equipe — Nível Apple

### O que muda

Transformar os cards genéricos da `/internal/team` em componentes premium alinhados ao design system KL Control.

### Design dos novos cards

```text
┌──────────────────────────────────────────┐
│                                          │
│   ┌──────┐                     ✏️  🗑️   │
│   │  LL  │  Lucas Lessa                  │
│   │      │  Diretor Executivo            │
│   └──────┘                               │
│                                          │
│   ✉ lucaslessa@klengeletrica.com.br      │
│                                          │
│   ─────────────────────────────────────  │
│   ETAPAS ATRIBUÍDAS (2)                  │
│   ● Fundação        Res. Solar   [badge] │
│   ● Estrutura       Ed. Aurora   [badge] │
└──────────────────────────────────────────┘
```

### Melhorias específicas

1. **Avatar premium** — 56px, `rounded-xl` (14px radius), fundo com tom semântico sutil (`rgba(15,31,61,0.06)`), iniciais em `font-mono-data` peso 800
2. **Tipografia refinada** — Nome em 15px/700 `#0d1829`, cargo em 13px/500 `#4a5568`, e-mail em 12px `#a0aec0`
3. **Card container** — `rounded-[14px]`, padding `20px`, hover com `shadow-md` e `translate-y(-1px)`, bordas `border-border`
4. **Ações hover** — botões com fundo `rounded-lg` e hover sutil (`bg-muted`), transição suave
5. **Separador e-mail** — ícone Mail dentro de caixa 32px `rounded-lg` com fundo `#f8fafc`
6. **Etapas** — layout com dot colorido por status, nome do projeto em muted, badge alinhado à direita
7. **Staggered animation** — fade-in escalonado nos cards (delay 0.05s por card)
8. **Header da página** — usar `PageHero` com contagem de membros e botão "Novo Membro" integrado

### Arquivo modificado

**`src/pages/internal/InternalTeam.tsx`** — reescrever o layout dos cards e header da página. Dialogs permanecem iguais.

