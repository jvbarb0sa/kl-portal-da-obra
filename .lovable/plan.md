

# Refinar menu lateral interno para paridade com referência visual

## Problema
O menu interno (`InternalLayout.tsx`) tem inconsistencias visuais vs. a referência e o menu cliente:
- Badge style diferente (frosted glass no interno vs. pill sólido com borda no cliente)
- Espaçamento entre itens e seções menos generoso
- Cor de texto inativo muito clara (0.7 vs. 0.55 do cliente)
- Section labels com tracking/opacity levemente diferentes
- Items sem `flex-1 truncate` no span do título

## Alteracoes em `src/layouts/InternalLayout.tsx`

1. **MenuBadge** -- alinhar com o estilo do ClientLayout:
   - Pill de 20px de altura com `borderRadius: 10`, `padding: '0 6px'`
   - Accent: `background: rgba(232,71,42,0.85)`, `color: #fff`, `border: 1px solid rgba(232,71,42,0.4)`
   - Neutral: `background: rgba(255,255,255,0.12)`, `color: rgba(255,255,255,0.6)`, `border: 1px solid rgba(255,255,255,0.08)`
   - Add `tabular-nums` class

2. **SidebarNavItem** -- ajustes finos:
   - Texto inativo: `rgba(255,255,255,0.55)` (mais contraste, match com cliente)
   - Gap do link: `10px` (de 9px)
   - Padding vertical: `py-2.5` (de py-2) para mais respiro
   - Icone inativo: `opacity: 0.7` explicito
   - Span do titulo com `flex-1 truncate`
   - `my-[1px]` no SidebarMenuItem (de my-[2px])

3. **NavSection labels** -- match com ClientLayout:
   - `tracking-[0.12em]` (de 0.1em)
   - `pt-4 pb-1.5` (de pt-3.5 pb-1) para mais separacao entre secoes
   - Cor: `rgba(255,255,255,0.30)` (de 0.4) -- mais sutil como na ref

4. **SidebarContent** -- `pt-2` (de pt-3) alinhando com cliente

5. **Separador abaixo do logo** -- border color `rgba(255,255,255,0.08)` (de 0.12) para sutileza

## Escopo
- 1 arquivo: `src/layouts/InternalLayout.tsx`
- Apenas refinamentos visuais, sem mudancas funcionais

