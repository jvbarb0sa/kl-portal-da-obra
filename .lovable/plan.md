

## Plano: Corrigir badge "0" aparecendo no Chat da sidebar

**Problema**: `item.badge && item.badge > 0` em JSX — quando `badge` é `0`, o `0 &&` curto-circuita e renderiza o número `0` como texto ao lado de "Chat".

**Correção**: `src/layouts/InternalLayout.tsx` — trocar `item.badge && item.badge > 0` por `item.badge !== undefined && item.badge > 0` nas duas ocorrências (linhas 68 e 77). Isso evita que o `0` seja renderizado como texto.

