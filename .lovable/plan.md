

# Plano: Redirecionar cliente para Início após login

## Problema

Dois locais redirecionam o cliente para `/client/projects` em vez de `/client/dashboard` (Início):

1. **Login.tsx (linha 134)**: Após login bem-sucedido, clientes vão para `/client/projects`
2. **Activate.tsx (linha 145)**: Após ativação de conta, clientes vão para `/client/projects`

## Correção

Alterar ambos os redirects para `/client/dashboard`:

| Arquivo | Linha | De | Para |
|---|---|---|---|
| `src/pages/Login.tsx` | 134 | `'/client/projects'` | `'/client/dashboard'` |
| `src/pages/Activate.tsx` | 145 | `'/client/projects'` | `'/client/dashboard'` |

Duas linhas alteradas, zero risco de side effects.

