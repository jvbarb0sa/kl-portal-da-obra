Vou melhorar o modal de “Novo criativo” para ficar mais claro, bonito e fácil de preencher.

Plano de implementação:

1. Reorganizar o modal em uma experiência mais guiada
- Adicionar um cabeçalho mais forte com ícone, título e descrição curta.
- Separar o formulário em blocos visuais: “Identificação”, “Planejamento” e “Conteúdo”.
- Trocar o layout atual muito “formulário seco” por cards internos com melhor espaçamento e leitura.

2. Melhorar os campos de entrada
- Usar `Label` de forma consistente em vez de label inline simples.
- Aumentar altura e conforto visual dos inputs/selects.
- Melhorar placeholders para orientar o que preencher.
- Destacar campos obrigatórios, especialmente Título.
- Incluir textos de apoio curtos onde fizer sentido.

3. Melhorar seleção de canal, status e prioridade
- Substituir selects mais importantes por botões/cards selecionáveis quando fizer sentido, principalmente canal e prioridade.
- Manter status com visual mais claro e alinhado ao pipeline.
- Tornar o estado selecionado mais evidente com borda/cor, sem sombras e mantendo o raio fixo de 6px.

4. Adicionar uma prévia lateral/resumo do criativo
- Mostrar uma prévia simples do post enquanto o usuário preenche título, campanha, canal, formato e data.
- Exibir um pequeno “resumo” com responsável, prioridade e status antes de criar.
- Isso ajuda o João/Lucas a entenderem o que será criado antes de clicar em “Criar criativo”.

5. Melhorar ações do rodapé
- Fixar/organizar melhor os botões no fim do modal.
- Deixar “Criar criativo” mais evidente.
- Manter “Cancelar” como ação secundária.

6. Corrigir UX de validação
- Evitar apenas depender do outline vermelho nativo do navegador.
- Adicionar validação simples no envio para título obrigatório com mensagem amigável.
- Bloquear criação quando o título estiver vazio.

Detalhes técnicos:
- Alteração principal em `src/pages/internal/InternalSocialHub.tsx`.
- Usar componentes já existentes em `src/components/ui`, como `Button`, `Input`, `Textarea`, `Label` e possivelmente `Badge`.
- Não usar Drawer; manter Dialog conforme regra do projeto.
- Não adicionar sombras; manter o visual com bordas, contraste e paleta existente.
- Manter `lucide-react` exclusivamente para ícones.
- Sem alteração de banco de dados nesta etapa, pois o pedido é melhoria de UI/UX do formulário atual.