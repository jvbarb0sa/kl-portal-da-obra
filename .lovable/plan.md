

# Plano: Remover restrição de largura máxima do Dashboard

## Problema
O container principal do dashboard do cliente tem `maxWidth: 1200` hardcoded, impedindo o conteúdo de ocupar 100% da largura disponível.

## Alteração

| Arquivo | Mudança |
|---|---|
| `src/pages/client/ClientDashboard.tsx` | Linha 120: remover `maxWidth: 1200` e `margin: '0 auto'` do container interno, mantendo apenas `padding: '28px 32px'`, `display: flex`, `flexDirection: column`, `gap: 20` |

Uma linha, uma propriedade removida. Sem impacto em outros componentes.

