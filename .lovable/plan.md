

## Plano: Adaptar o azul (sidebar/navy) no dark mode

### Problema
A sidebar usa um tom navy escuro (`226 93% 23%` light → `226 90% 10%` dark). No dark mode, o fundo geral já é escuro (`225 15% 8%`), fazendo a sidebar se misturar com o resto — o azul "não muda" visivelmente. O mesmo ocorre em avatares de perfil que usam `bg-sidebar`.

### Solução
Tornar a sidebar dark mode mais distinta, usando um tom navy levemente mais claro e com mais saturação para criar contraste com o fundo escuro geral. Ajustar accent, border e foreground da sidebar para reforçar hierarquia.

### Mudanças

| Arquivo | Ação |
|---------|------|
| `src/index.css` | Ajustar variáveis `.dark` da sidebar: `--sidebar-background` de `226 90% 10%` → `226 60% 16%` (navy mais visível), `--sidebar-accent` de `226 75% 14%` → `226 55% 22%`, `--sidebar-border` de `226 50% 18%` → `226 45% 24%`, `--sidebar-foreground` de `215 15% 60%` → `215 20% 70%` (texto mais legível) |

### Resultado
No dark mode, a sidebar terá um tom navy/azulado claramente distinto do fundo carvão, criando uma separação visual nítida entre sidebar e conteúdo.

