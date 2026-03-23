

## Plano: Migrar sidebar do cliente para o padrão do portal interno

**Diferenças atuais**: A sidebar do cliente usa um `<aside>` + `<Sheet>` manual, enquanto a interna usa o componente `<Sidebar>` do shadcn com `SidebarProvider`, `SidebarContent`, `SidebarMenu`, etc. Isso resulta em inconsistência visual e comportamental.

**Mudanças em `src/layouts/ClientLayout.tsx`**:

1. **Adotar componentes shadcn Sidebar** — Substituir o `<aside>` manual e o `<Sheet>` pelo mesmo padrão do interno: `SidebarProvider` > `Sidebar collapsible="icon"` > `SidebarContent` > `SidebarGroup` > `SidebarMenu` > `SidebarMenuItem` > `SidebarMenuButton`.

2. **Adicionar label de seção** — Incluir `SidebarGroupLabel` com "Meu Portal" (ou similar) no mesmo estilo do "Operações" do interno (`text-[9px] font-extrabold uppercase`, `rgba(255,255,255,0.4)`).

3. **Footer com SidebarMenu** — Envolver Settings e Sair em `SidebarMenu` > `SidebarMenuItem` > `SidebarMenuButton` para ter o mesmo comportamento de collapse do interno.

4. **Suporte a collapse** — Usar `useSidebar()` para obter `collapsed` e esconder labels de texto quando colapsado, exatamente como o interno faz.

5. **Wrap layout com SidebarProvider** — O `ClientLayout` root passa a usar `<SidebarProvider>` envolvendo tudo, igual ao interno.

6. **Remover Sheet** — O `<Sheet>` manual para mobile não é mais necessário pois o Sidebar shadcn já gerencia o mobile.

Nenhuma mudança em lógica de rotas, auth ou dados.

