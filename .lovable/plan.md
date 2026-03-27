

# Plano: Elevar o Project Spotlight para nível premium

## Problema
O card "Sua Obra" está funcional mas visualmente genérico — barra de progresso vermelha sobre fundo rosa, timeline mini com cor fixa vermelha, e layout sem respiração visual. Parece output de template, não um painel operacional de alta gama.

## Redesign do SpotlightCard

### 1. Barra de progresso principal
- Trocar fundo `#fee2e2` (rosa) por `#f1f5f9` (cinza neutro do sistema)
- Cor da barra: usar gradiente sutil `#e8472a` → `#f06040` para profundidade
- Altura de 8px → 7px com `border-radius: 4px`
- Manter shimmer effect mas com opacidade reduzida (0.2)

### 2. Stage Segments
- Aumentar altura de 6px → 5px mas com gap de 2px (mais refinado)
- Adicionar tooltip hover mostrando nome da etapa + percentual
- Usar cores do design system: completed=#10b981, in_progress=#3b82f6, pending=#e2e8f0

### 3. Timeline Mini
- Trocar cor vermelha fixa por cor semântica baseada no status temporal:
  - Dentro do prazo (>30d): `#3b82f6` (azul info)
  - Prazo próximo (<30d): `#f59e0b` (âmbar)
  - Atrasado: `#ef4444` (vermelho)
- Dot "Hoje" com halo duplo (anel externo + interno) conforme design system
- Track background mais sutil

### 4. Layout e espaçamento
- Padding de `24px 28px` → `28px 32px` para mais respiração
- Separador footer mais sutil: `border-top: 1px solid #f1f5f9` → usar `border-border/40`
- Aumentar `mb-5` do header para `mb-6`

### 5. Percentual de progresso
- Mover o `27%` para ficar alinhado à direita do label "PROGRESSO" (mesma linha)
- Fonte: `text-[22px]` → `text-[26px]` com `font-mono-data` para destaque tabular
- Cor dinâmica: >70% verde, 30-70% foreground, <30% âmbar

### 6. Hover state
- Border transition para `#cbd5e1` + shadow `0 4px 24px rgba(0,0,0,0.05)` (mais sutil)
- Arrow `→` com translate-x de 0.5 → 1px no hover

### 7. Insight line no footer
- Usar ícone Lucide (`CheckCircle2` para positive, `AlertTriangle` para warning) em vez de emoji unicode
- Tamanho do ícone: 14px com cor semântica

### 8. CompactProjectCard
- Mesmo refinamento de cores na barra de progresso (gradiente sutil)
- Badge de dias com background pill sutil quando atrasado: `bg-red-50 text-red-600 px-2 py-0.5 rounded-full`

## Arquivo editado

| Arquivo | Ação |
|---|---|
| `src/components/client-dashboard/DashboardProjectSpotlight.tsx` | Reescrever subcomponentes com refinamentos visuais |

Zero mudanças de props ou API. Retrocompatível.

