

## Plano: Adicionar menção @membro no campo de comentário

### O que será feito
Criar um componente `MentionTextarea` que detecta quando o usuario digita `@` e exibe um dropdown com os membros da equipe do projeto para selecao. Ao selecionar, insere `@Nome` no texto.

### Alterações

**Novo: `src/components/MentionTextarea.tsx`**
- Textarea que monitora digitacao de `@`
- Ao digitar `@`, exibe popover/dropdown posicionado abaixo do textarea com lista filtrável de `teamMembers`
- Filtro em tempo real pelo texto após o `@`
- Click ou Enter insere `@Nome` no texto e fecha o dropdown
- Escape fecha o dropdown
- Estilizar menções com destaque visual (cor primária)

**`src/pages/client/ClientProjectDetail.tsx`**
- Substituir `<Textarea>` pelo novo `<MentionTextarea>`
- Passar lista de `teamMembers` como prop
- Atualizar placeholder para indicar funcionalidade: `"Escreva sua dúvida ou use @ para mencionar alguém..."`

### Detalhes técnicos
- Usa estado local para rastrear posição do cursor e texto de busca após `@`
- Dropdown renderizado com Popover ou div absoluto posicionado
- Lista filtrada por `teamMember.name.toLowerCase().includes(query)`
- Ao selecionar membro, substitui `@query` por `@NomeCompleto ` no texto

