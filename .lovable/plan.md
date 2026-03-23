
## Plano: corrigir o PortalSwitcher no rodapé da sidebar

**Problema identificado**: o `PortalSwitcher` ainda está fora do mesmo padrão estrutural dos outros itens do footer. Hoje ele é um `<button>` solto com espaçamento próprio, enquanto `Configurações` e `Sair` usam `SidebarMenu > SidebarMenuItem > SidebarMenuButton`. Isso cria inconsistência visual, comportamento diferente no collapse e sensação de “bug” no bloco inferior.

### O que vou ajustar

1. **Padronizar o PortalSwitcher com os outros actions**
   - Refatorar `src/components/PortalSwitcher.tsx` para ele usar o mesmo shape visual de `Configurações` e `Sair`
   - Mesmos paddings, gap, altura visual, raio e tipografia
   - Mesmo comportamento no hover

2. **Corrigir comportamento no modo collapsed**
   - Hoje o componente só esconde o texto, mas não adapta alinhamento/padding como os outros itens
   - Vou centralizar corretamente o ícone no modo icon-only e remover sobras laterais para ele ficar idêntico ao restante da sidebar colapsada

3. **Integrar o PortalSwitcher dentro do mesmo bloco de menu**
   - Em `src/layouts/InternalLayout.tsx` e `src/layouts/ClientLayout.tsx`, o switcher deve entrar no mesmo `SidebarMenu`
   - Isso garante consistência de spacing vertical e hierarchy no footer
   - Também evita que ele “quebre” a leitura entre perfil, ações e assinatura

4. **Refinar a hierarquia do footer**
   - Manter o espaçamento entre:
     - perfil -> actions
     - actions -> assinatura
   - Mas fazer o PortalSwitcher parecer uma ação nativa do sistema, não um elemento separado

5. **Preservar a assinatura FCS-STUDIO**
   - O crédito continua abaixo de `Sair`
   - Sem competir visualmente com as ações
   - Mantendo alinhamento à esquerda e contraste sutil

### Arquivos envolvidos
- `src/components/PortalSwitcher.tsx`
- `src/layouts/InternalLayout.tsx`
- `src/layouts/ClientLayout.tsx`

### Resultado esperado
O rodapé da sidebar vai ficar com este fluxo visual:

```text
[ perfil ]
   24px
[ trocar portal ]
[ configurações ]
[ sair ]
   32–40px
[ Desenvolvido por ]
[ FCS-STUDIO ]
```

### Detalhe técnico
A principal correção não é só “mexer no spacing”, e sim **parar de tratar o PortalSwitcher como botão isolado**. Ele precisa seguir a mesma API visual e estrutural do restante do footer para eliminar a sensação de desalinhamento e comportamento inconsistente.
