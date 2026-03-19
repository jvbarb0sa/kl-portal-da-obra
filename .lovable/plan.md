

## Adicionar crédito "Desenvolvido por FCS-STUDIO" no painel interno

**O que**: Inserir um rodapé discreto com o texto "Desenvolvido por FCS-STUDIO" no final da sidebar do painel interno.

**Onde**: `src/layouts/InternalLayout.tsx` — no componente `InternalSidebar`, abaixo dos botões de Configurações/Sair, antes do fechamento do `<Sidebar>`.

**Como**: Adicionar um `<div>` com texto pequeno, centralizado, em cor discreta (`text-sidebar-foreground/40`), com padding inferior. Quando a sidebar estiver colapsada, o texto será ocultado.

