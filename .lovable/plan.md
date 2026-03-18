

## Plano: Melhorar visualização de datas no Gantt

### Problema

A imagem de referência mostra datas como `01 mar 25 → 30 set 26` — lowercase, formato abreviado pouco legível. O formato atual (`dd MMM yy`) produz texto minúsculo e pouco profissional.

### Mudanças em `src/components/GanttChart.tsx`

1. **Formato de datas nos projetos (coluna fixa)** — Linha ~197: Mudar de `dd MMM yy` para `dd/MM/yyyy` (ex: `01/03/2025 → 30/09/2026`). Formato mais familiar em pt-BR e mais legível.

2. **Aumentar tamanho da fonte das datas** — Subir de `text-[10px]` para `text-[11px]` na linha de datas do projeto para melhor legibilidade.

3. **Separador visual melhor** — Trocar `→` por `–` (en-dash) ou manter `→` mas com cor mais contrastante.

4. **Header de meses** — Linha ~142-143: Capitalizar primeira letra do mês usando `capitalize` (já existe) e garantir formato `MMM yyyy` com espaçamento adequado. Aumentar fonte de `text-[10px]` para `text-[11px]`.

5. **Formato nas datas do tooltip** (`GanttTooltip.tsx` linhas ~62-65) — Aplicar mesmo formato `dd/MM/yyyy` para consistência.

### Arquivos

| Arquivo | Ação |
|---------|------|
| `src/components/GanttChart.tsx` | Editar — formato de datas, tamanho de fonte |
| `src/components/GanttTooltip.tsx` | Editar — formato de datas consistente |

Ambos os portais (interno e cliente) usam os mesmos componentes, aplicação automática.

