

## Remover em dashes (—) do projeto inteiro

### Escopo
464 ocorrências em 37 arquivos dentro de `src/` + 25 em 2 arquivos em `supabase/functions/`. Total: ~40 arquivos.

### Categorias de substituição

**1. Fallback de dados vazios** (`|| '—'` e `>'—'<`)
- Ex: `client?.company || '—'`, `cost.vendor || '—'`
- Substituir por: `'-'` (hífen simples)
- ~55 ocorrências em 6 arquivos

**2. Texto descritivo / UI visível** (separador entre frases)
- Ex: `"Cronograma comprometido — replanejar"`, `"Agenda livre — nenhum compromisso"`
- Substituir por: `, ` (vírgula + espaço) ou `. ` conforme contexto
- ~80 ocorrências em ~20 arquivos

**3. Placeholders de input**
- Ex: `placeholder="Rua, número — bairro, cidade"` → `"Rua, número, bairro, cidade"`
- Ex: `placeholder="Blocos cerâmicos — lote 4"` → `"Blocos cerâmicos, lote 4"`

**4. Comentários de código** (`// Hook — call to...`)
- Substituir `—` por `:` ou `,` conforme clareza
- Sem impacto visual

**5. Títulos/nomes em mock data e relatórios**
- Ex: `'# Geral — KL Engenharia'` → `'# Geral, KL Engenharia'`
- Ex: `Relatório — ${project.name}` → `Relatório: ${project.name}` (ou vírgula)
- Ex: `' — ' + u.content` → `', ' + u.content`

**6. Títulos de gráficos/seções**
- Ex: `"Curva S — Avanço Físico-Financeiro"` → `"Curva S, Avanço Físico-Financeiro"`

### Arquivos afetados (~40)
Todos os arquivos em `src/` e `supabase/functions/` que contenham `—`. Cada um será editado com as substituições adequadas ao contexto.

### Resultado
Zero ocorrências de `—` em todo o projeto.

