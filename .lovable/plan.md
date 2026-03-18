

## Plano: Editar e Excluir Projetos na Lista Interna

### Mudancas

#### 1. `src/stores/projectStore.ts` — Adicionar mutations

- `updateProject(id, data)` — atualiza campos do projeto (name, clientId, description, address, startDate, deadline, budget, status) e emite
- `deleteProject(id)` — remove do array projects e emite

#### 2. `src/pages/internal/InternalProjects.tsx` — Adicionar acoes na tabela

- Nova coluna "Acoes" na tabela com DropdownMenu (icone MoreHorizontal) por linha
  - "Editar" — abre dialog de edicao pre-preenchido com dados do projeto
  - "Excluir" — abre AlertDialog de confirmacao
- Reutilizar o mesmo form do dialog de criacao para edicao (estado `editingProject` controla se esta criando ou editando)
- AlertDialog com mensagem "Tem certeza que deseja excluir [nome]?" + botoes Cancelar/Excluir
- Toast de feedback em ambas acoes

### Componentes reutilizados

DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction, MoreHorizontal (lucide), Pencil (lucide), Trash2 (lucide)

### Arquivos editados

- `src/stores/projectStore.ts`
- `src/pages/internal/InternalProjects.tsx`

