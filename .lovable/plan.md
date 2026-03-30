

## Simplificar o Dialog de Edição de Parcela

### Problema
O dialog atual tem tudo misturado numa única tela longa: header + campos + impacto orçamentário + status manual + regras operacionais + observações + histórico de pagamentos. Para um usuário operacional, é muita informação de uma vez.

### Solução: Separar em Abas (Tabs)

Dividir o conteúdo em **2 abas** dentro do mesmo dialog, mantendo o header contextual (Parcela #N, status, progresso) sempre visível:

**Aba 1 — "Dados" (default)**
- Descrição, Valor, Vencimento (campos essenciais)
- Impacto no orçamento (só aparece se budget > 0)
- Observações

**Aba 2 — "Operacional"**
- Status manual (select)
- Regras operacionais (cards de bloqueio)
- Histórico de pagamentos (collapsible)

### Benefícios
- Tela principal fica limpa e focada nos campos que o usuário edita 90% das vezes
- Informações secundárias (regras, status manual, histórico) ficam a um clique
- Header com contexto financeiro permanece visível em ambas as abas

### Arquivo a modificar

| Arquivo | Ação |
|---|---|
| `src/components/financial/InstallmentsTable.tsx` | Reorganizar linhas 538-727 em Tabs (Dados / Operacional), usando o componente `Tabs` já existente em `@/components/ui/tabs` |

### Estrutura do código

```text
DialogContent
├── Header (parcela #, badge, recebido, X) — sempre visível
├── Tabs
│   ├── TabsList ["Dados", "Operacional"]
│   ├── TabsContent "dados"
│   │   ├── Descrição
│   │   ├── Valor + Vencimento (grid 2 cols)
│   │   ├── Impacto orçamento (condicional)
│   │   └── Observações
│   └── TabsContent "operacional"
│       ├── Status manual
│       ├── Regras operacionais (cards)
│       └── Histórico de pagamentos (collapsible)
└── Footer (Cancelar + Salvar) — sempre visível
```

