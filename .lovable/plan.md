

# Reescrever Dialog de Adicionar Documento

## O que muda

Substituir o dialog atual de upload de documento por uma UI com 2 abas, idêntica às imagens de referência. Aplicar em todos os locais que usam o dialog de adicionar documento (ClientDocuments + InternalProjectDetail).

## Arquitetura

Criar um componente reutilizavel `AddDocumentDialog` que encapsula toda a UI e lógica do dialog.

### Aba 1 — "Utilizar documento"
- Ícone de documento + label "Utilizar documento"
- Select "Modelo do documento" (ex: Termos de consentimento - 1)
- Input "Nome do documento" com placeholder
- Banner rosa/gradient: "Crie documentos com o Workers IA" + botão "Criar documento" com ícone sparkles
- Separador
- Seção "Informações pessoais" com botão "Editar informações"
  - Nome completo, Nascimento, CPF (dados do perfil do usuário logado)

### Aba 2 — "Enviar documento"
- Input "Nome do documento"
- Área de drag-and-drop com borda tracejada laranja
  - Ícone PDF, "Clique para enviar ou arraste e solte", "PDF, até 15MB."
- Preview do arquivo enviado: ícone PDF + nome + tamanho + menu de 3 pontos
- Input file hidden acionado pelo clique na área

### Footer (ambas as abas)
- Esquerda: botão "Fechar" (outline)
- Direita: botão "Gerar documento" (azul primário / `#3b82f6`)

### Tabs
- Usar componente `Tabs` do shadcn com underline azul no tab ativo

## Arquivos modificados

| Arquivo | Alteração |
|---------|-----------|
| `src/components/AddDocumentDialog.tsx` | **Novo** — componente reutilizável com as 2 abas |
| `src/pages/client/ClientDocuments.tsx` | Substituir dialog inline pelo novo componente |
| `src/pages/internal/InternalProjectDetail.tsx` | Substituir dialog de documento pelo novo componente |

## Detalhes técnicos

- Manter toda a lógica existente do `useAddDocument` mutation
- A aba "Utilizar documento" será visual/placeholder por ora (modelos de documento seriam uma feature futura com dados reais)
- A aba "Enviar documento" mantém a funcionalidade de upload atual
- Props do componente: `open`, `onOpenChange`, `projectId`, `projects` (para select se necessário)
- Estilo do dialog: `sm:max-w-[560px]`, bordas arredondadas, sem padding extra
- Drag-and-drop: suporte a `onDragOver`/`onDrop` além do click

