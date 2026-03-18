

## Plano: Refinar Dark Mode Global — Contraste e Hierarquia

### Problemas Identificados

Analisei Login, Dashboard, Projetos, Custos e Team. Os problemas principais:

1. **Background vs Card quase iguais** — 8% vs 12% lightness (diferença de 4%, mal perceptível)
2. **Borders invisíveis** — `224 10% 18%` desaparece em superfícies escuras
3. **Inputs se perdem** — `224 10% 16%` sobre card `224 12% 12%` é quase igual
4. **Muted-foreground muito apagado** — `215 10% 55%` dificulta leitura de textos secundários
5. **Hover states fracos** — `bg-muted/40` é imperceptível
6. **Login sem separação** — `bg-card` e `bg-background` são visualmente idênticos
7. **Shadows hardcoded** — `.shadow-premium` e `.shadow-premium-lg` usam valores de light mode

### Solução

Aumentar os deltas de lightness entre camadas, reforçar borders, e elevar a legibilidade dos textos secundários.

### Mudanças

| Arquivo | Ação |
|---------|------|
| `src/index.css` | Reescrever variáveis `.dark` com hierarquia clara + fix shadow utilities |

### Novos valores `.dark`

```text
Camada          Antes              Depois              Delta
─────────────────────────────────────────────────────────────
background      225 15% 8%         228 14% 7%          base mais profundo
card            224 12% 12%        226 13% 13%         +6% (era +4%)
popover         224 10% 15%        226 13% 16%         +9%
secondary       224 12% 16%        226 13% 16%         alinhado
muted           224 10% 14%        226 12% 11%         entre base e card
accent          224 12% 18%        226 13% 18%         hover layer
border          224 10% 18%        226 10% 22%         +15% (era +10%), visível
input           224 10% 16%        226 10% 20%         +13%, distinguível
muted-fg        215 10% 55%        215 12% 58%         mais legível
secondary-fg    210 20% 90%        210 18% 92%         mais brilhante
```

Além disso:
- **`.shadow-premium`** e **`.shadow-premium-lg`**: adicionar versões dark-aware usando `hsl(var(--background))` ou atualizar opacidades
- **Glass utilities**: ajustar opacidades para dark (`0.80` → `0.60` para mais blur effect)

### Resultado Esperado
- Separação clara entre sidebar, fundo e cards
- Borders visíveis sem serem agressivas
- Textos secundários legíveis
- Inputs distinguíveis do fundo dos cards
- Login com divisão visual entre painel esquerdo e direito

