

## Plano: Criar painel/popover do perfil do usuário

Ao clicar no bloco de perfil "Karla Lima" no sidebar, abrir um popover/painel com as informações do usuário, similar ao screenshot enviado.

### Alteração em `src/layouts/InternalLayout.tsx`

1. Importar `Popover`, `PopoverTrigger`, `PopoverContent` de `@/components/ui/popover`
2. Envolver o bloco de perfil (linhas 56-66) com `Popover` + `PopoverTrigger`
3. Adicionar `PopoverContent` com:
   - Avatar "KL" grande
   - Nome "Karla Lima" em destaque
   - Subtítulo "Admin · KL Engenharia"
   - Fundo escuro (`bg-[#1e2a4a]`) para manter consistência com o sidebar
   - Posicionamento `side="top"` para abrir acima do perfil
4. Tornar o bloco de perfil clicável com `cursor-pointer`

