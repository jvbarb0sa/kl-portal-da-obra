

## Plano: Refinamento Final do Dark Mode Global

### Problemas Remanescentes

Analisei o Login, Dashboard, Projetos, Custos e Settings no dark mode. Problemas:

1. **`--muted` (11%) vs `--card` (13%)** — apenas 2% de delta. Progress bars, badges e TabsList sobre cards ficam invisíveis
2. **TabsTrigger ativo** usa `bg-background` (7%), que afunda abaixo do container `bg-muted` (11%) — hierarquia invertida
3. **`hover:bg-muted/40`** em tabelas — 40% de opacidade sobre 7% de fundo gera ~9%, invisível
4. **Header `bg-card/50`** — semi-transparente, imperceptível no dark
5. **Login** — painel esquerdo (`bg-card` 13%) e direito (`bg-background` 7%) têm pouca separação visual
6. **Alert dialog** — `bg-background` (corrigido no dialog normal, mas AlertDialog ainda usa `bg-background`)

### Mudanças

| Arquivo | Acao |
|---------|------|
| `src/index.css` | `--muted` de `226 12% 11%` → `226 12% 17%` (acima do card, visível como surface secundária). Adicionar utilitário `.dark` para hover rows em tabelas |
| `src/components/ui/tabs.tsx` | TabsTrigger ativo: `bg-background` → `bg-card` (elevação correta) |
| `src/components/ui/alert-dialog.tsx` | AlertDialogContent: `bg-background` → `bg-card text-card-foreground`, `shadow-lg` → `shadow-premium` |
| `src/layouts/InternalLayout.tsx` | Header: `bg-card/50` → `bg-card` (sólido, visível) |
| `src/layouts/ClientLayout.tsx` | Header: `bg-card/50` → `bg-card` (mesmo ajuste) |
| `src/pages/Login.tsx` | Painel esquerdo: adicionar `dark:bg-card/80` ou usar classe glass para separação, e reforçar a borda |

### Hierarquia Final (Dark)

```text
Camada           Lightness    Uso
────────────────────────────────────────
background       7%           Base, fundo geral
card             13%          Cards, panels, headers, dialogs
muted            17%          TabsList, progress tracks, badges, chips
accent           18%          Hover states
border           22%          Bordas visíveis
input            20%          Campos de input
```

### Resultado
- Progress bars visíveis sobre cards
- TabsList com hierarquia correta
- Hover em tabelas perceptível
- Headers sólidos e distinguíveis
- Login com separação clara entre painéis
- AlertDialog consistente com Dialog

