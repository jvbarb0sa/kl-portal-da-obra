## Diagnóstico

A Agenda hoje é estruturalmente correta mas visualmente leve demais: eventos somem, filtros gastam largura sem feedback, mês/lista parecem vazios, modal pede atenção linear pesada. Refino editorial — preservar arquitetura (queries, mutations, tipos, fluxos), atacar densidade, hierarquia e estados.

Veto Anti-IA: zero gradientes decorativos, zero glassmorphism, nada de hero inflado. Tudo via tokens DS v3, raio 6px, lucide-react, sem sombras decorativas.

## Mudanças por arquivo

### 1. `MonthView.tsx` — mês informativo
- Aumentar massa visual dos pills: altura 22px (era 20), `font-medium` no título, badge de horário com peso, fundo categórico mais sólido (subir opacidade do token `bg-*/0.18`).
- Aumentar slots visíveis para até 4 (quando célula comportar) e overflow "+N mais" clicável que abre popover do dia.
- Indicador de densidade: linha fina inferior na célula com `opacity` proporcional ao nº de eventos (0/1/2/4+ steps), cor `bg-foreground/30`.
- Reforçar "hoje": além do círculo primary, sutil border-top-2 primary na célula.
- Ícone do tipo (3x3) à esquerda do pill, garantindo distinção visual sem depender só de cor.

### 2. `WeekView.tsx` — eventos com presença
- `EventBlock` (revisar): subir contraste do fundo categórico, garantir título legível em `text-[12px] font-semibold`, ícone do tipo sempre visível mesmo compacto, badge de estado (recorrente/privado/externo) em canto.
- Faixa vertical de cor (3px) no left edge usando `accentClass` para reforço categórico mesmo em blocos curtos.
- Linha "agora" continua, mas adicionar label horário discreto.

### 3. `AgendaListView.tsx` — visão operacional
- Já tem boa estrutura; ajustes: aumentar densidade (reduzir py de 2.5 → 2), adicionar badges de estado (recorrente já tem; somar privado, externo, dia inteiro como pills minúsculas), origem/módulo quando `relatedEntity` existir como link clicável.
- Empty state contextual (só quando filtros ativos, mostrar "ajuste filtros").
- Sticky day header com contador `N eventos` à direita.

### 4. `InternalAgenda.tsx` — sidebar enxuta + header
- Sidebar de 220px → 188px.
- Cada `FilterToggle` ganha contador (`count` por tipo no rawEvents) à direita em `tabular-nums text-muted-foreground`.
- Estado ativo/inativo mais óbvio: item desativado fica com `opacity-40` e checkbox vazio; ativo com fundo `bg-muted/50` sutil ao hover.
- Header: adicionar contador total visível "N eventos" ao lado do periodLabel.

### 5. `NewEventDialog.tsx` — fluxo progressivo
Reorganizar ordem dos campos e enxugar o topo:
1. **Essencial (sempre aberto)**: Título → Data/horário → Tipo (compactado).
2. **Detalhes (collapsible, fechado por padrão)**: Local, Descrição.
3. **Pessoas e acesso (collapsible)**: Participantes, Visibilidade.
4. **Recorrência (collapsible)**.

- Tipo: trocar chips grandes por grid 4-col compacto (altura 32px, ícone 3x3 + label 11px). Reduz altura do bloco ~40%.
- Participantes: passar `searchable` flag (verificar `AttendeeSelector` — se não tem busca, adicionar input filter local simples).
- Collapsibles via `@/components/ui/collapsible` (já existe shadcn).

## Fora de escopo (não mexer)
- Schema do banco, RPC `get_user_calendar`, mutations.
- Arquitetura de popovers/dialogs.
- Drag & drop.
- Mobile (já tem layout próprio com `isMobile`).

## Verificação
- Build limpo.
- Smoke visual: semana/mês/lista renderizam, criar evento funciona com nova ordem, filtros aplicam, contadores corretos.

```text
Header [Hoje ◀ ▶ período · N eventos]      [Sem|Mês|Lista] [+ Novo]
─────────────────────────────────────────────────────────────────
Sidebar 188px        │  View (mês mais denso, semana com cor sólida,
─ Tipos  (contagem)  │   lista operacional com badges + sticky day)
─ Outros (contagem)  │
```
