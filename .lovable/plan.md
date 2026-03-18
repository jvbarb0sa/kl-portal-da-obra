

## Plano: Remover aba "Plano" das Configurações Internas

Remover a aba "Plano & Faturamento" da página `src/pages/internal/InternalSettings.tsx`, pois é um projeto interno sem necessidade de billing.

### Mudanças

| Arquivo | Ação |
|---------|------|
| `src/pages/internal/InternalSettings.tsx` | Remover o `TabsTrigger` "Plano", o `TabsContent value="plano"` inteiro, e o import do ícone `CreditCard`. Mudar grid de 5 para 4 colunas no `TabsList`. |

