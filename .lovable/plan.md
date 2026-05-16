## Diagnóstico

Os "tracinhos cinza escuro" colados na borda direita do sidebar (visíveis na imagem) são **segmentos do thumb da scrollbar do `SidebarContent`**, renderizados pela regra global `.dark *::-webkit-scrollbar` em `src/index.css` (linhas 806-822). Como o conteúdo do sidebar tem overflow vertical, o WebKit pinta um track de 10px com thumb em `hsl(var(--border-default))` rente à borda direita, criando esses blocos retangulares antes do hairline que separa sidebar e conteúdo.

Não é decoração intencional — é scrollbar sangrando dentro de uma superfície que deveria ser visualmente limpa (padrão Linear/Vercel: sidebar nunca mostra scrollbar nativa).

## Mudança

Em `src/index.css`, adicionar regra que oculta a scrollbar **apenas dentro de elementos `[data-sidebar]`**, preservando a scrollbar global do resto do app:

```css
.dark [data-sidebar] *::-webkit-scrollbar,
[data-sidebar] *::-webkit-scrollbar {
  width: 0;
  height: 0;
}
.dark [data-sidebar], [data-sidebar] {
  scrollbar-width: none;
}
```

Aplica a ambos os portais (cliente e interno, ambos usam o mesmo componente `Sidebar` do shadcn) e a ambos os temas — no light mode o problema também existe, só é menos visível.

## Escopo

- 1 arquivo editado: `src/index.css` (≈8 linhas adicionadas).
- Zero impacto em componentes, lógica ou outras scrollbars (tabelas, main, dialogs continuam com scrollbar dark customizada).
- Não toca em `ClientLayout.tsx` nem em `sidebar.tsx`.

## Validação

- Verificar visualmente `/client/dashboard` no dark mode: borda direita do sidebar deve ficar limpa, só o hairline `--sidebar-border`.
- Conferir que scroll do sidebar ainda funciona (rolagem por trackpad/wheel preservada).
- Conferir que scrollbar do `main` (conteúdo) permanece visível e estilizada.