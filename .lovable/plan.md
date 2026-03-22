

## Plano: Fixar tag "Desenvolvido por FCS-STUDIO" no bottom

**Problema**: A tag está dentro do fluxo do `<main>`, ficando logo abaixo do conteúdo — quando há pouco conteúdo, ela fica "solta" no meio da tela (como na screenshot). O usuário quer ela sempre grudada no rodapé da viewport, mas sem sobrepor elementos interativos.

**Solução**: Usar `sticky bottom-0` dentro do `<main>` com `pointer-events-none` para nunca bloquear cliques. Isso faz a tag acompanhar o scroll e ficar sempre visível no bottom, mas como é `pointer-events-none`, botões e cards por trás continuam clicáveis.

**Arquivos**:

1. **`src/layouts/InternalLayout.tsx`** (linha 198) — Trocar de `<p className="text-right pr-4 pb-2 pt-4 ...">` para `<p className="sticky bottom-0 text-right pr-4 py-2 pointer-events-none ...">`

2. **`src/layouts/ClientLayout.tsx`** (linha 147) — Mesma alteração

