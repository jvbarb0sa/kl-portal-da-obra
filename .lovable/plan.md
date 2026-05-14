# Item 6 — Escala tipográfica tokenizada

## Diagnóstico

O portal cliente usa hoje **~15 valores ad-hoc** (`text-[10px]` … `text-[22px]`) espalhados por dezenas de arquivos. Sem token, qualquer ajuste de hierarquia vira caça a string. A escala atual também está abaixo do floor de legibilidade Apple (10–11px em narrativa).

## Proposta — escala de 7 níveis

Adicionar em `src/index.css` (dentro de `@layer base`) variáveis CSS + utilitárias `@layer components`:

```text
--text-micro   : 11px / 16  → metadados, contadores tabulares (substitui 10–11px)
--text-caption : 12px / 18  → labels secundários, badges (substitui 12px)
--text-body    : 13px / 20  → corpo padrão (substitui 13px)
--text-body-lg : 15px / 22  → títulos de card, subtítulos (substitui 15px)
--text-title   : 18px / 24  → títulos de seção (substitui 18px)
--text-display : 22px / 28  → hero number, large title de tela
--text-hero    : 28px / 34  → âncora tipográfica (Large Title Apple)
```

Utilities expostas como classes semânticas:
`.t-micro`, `.t-caption`, `.t-body`, `.t-body-lg`, `.t-title`, `.t-display`, `.t-hero`.

Cada uma encapsula `font-size` + `line-height` + `letter-spacing` quando aplicável (`tracking-tight` no display/hero).

## Adoção (sem refator destrutivo)

Esta sessão **apenas cria os tokens** e **converte 1 tela piloto** (`/client/dashboard` — Hero card + Spotlight) para validar a escala. Demais telas seguem com `text-[Npx]` até futura varredura aprovada.

Regra: nada de classes uppercase/eyebrow novas. Tokens são neutros — peso/cor seguem aplicados pontualmente.

## Arquivos tocados

- `src/index.css` — adicionar bloco `--text-*` + 7 utilitárias em `@layer components`
- `src/components/client-dashboard/DashboardHeroCard.tsx` — substituir `text-[Npx]` pelas classes `.t-*`
- `src/components/client-dashboard/DashboardProjectSpotlight.tsx` — idem

## Não inclui

- Refator das outras 18+ telas/componentes (sessão futura)
- Mudança de fonte (Inter mantida)
- Alteração de pesos ou cores
- Remoção de `font-mono-data` (mantido onde já existe)

## Risco / rollback

Baixo. Tokens são aditivos; tela piloto é isolada. Rollback = reverter 3 arquivos.
