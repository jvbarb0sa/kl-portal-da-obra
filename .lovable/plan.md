

# Conectar Google Drive — Sincronização de Documentos

## Contexto
O projeto já possui uma tabela `documents` no banco de dados e uma página de documentos funcional (`ClientDocuments`). A integração com Google Drive permitirá listar e importar arquivos diretamente de uma pasta do Drive para dentro do sistema.

Não há conexões configuradas no workspace ainda. O conector Google Drive está disponível nativamente na plataforma.

## Etapas

### 1. Conectar o Google Drive ao projeto
Usar o conector nativo `google_drive` para vincular uma conta Google ao workspace. Isso disponibiliza as credenciais como variáveis de ambiente para Edge Functions.

### 2. Criar Edge Function `google-drive-sync`
Uma função backend que usa o connector gateway para interagir com a API do Google Drive:
- **Listar arquivos** de uma pasta configurada (filtrar por tipos relevantes: PDF, DOCX, imagens)
- **Baixar arquivo** específico e salvar no storage do projeto (`project-photos` ou um novo bucket `project-documents`)
- **Importar para tabela `documents`** — criar registro com URL do storage, nome, tipo e data

Endpoint: `POST /google-drive-sync`
- Ação `list`: retorna arquivos da pasta Drive
- Ação `import`: baixa arquivo do Drive → faz upload no storage → insere na tabela `documents`

### 3. Criar UI de sincronização
Adicionar uma opção na página de documentos e/ou na aba de Integrações:
- Botão "Importar do Google Drive" no `AddDocumentDialog`
- Lista de arquivos do Drive com checkboxes para selecionar quais importar
- Feedback visual de progresso durante a importação

### 4. Atualizar a aba de Integrações
Mudar o card do Google Drive de "Em breve" para "Disponível", com botão para conectar/desconectar.

## Arquitetura

```text
Frontend                    Edge Function               Google Drive
────────                    ─────────────               ────────────
"Importar do Drive"  ──►  google-drive-sync  ──►  Connector Gateway
                              │                         │
                              ◄─── lista de arquivos ───┘
                              │
                          Download arquivo
                              │
                          Upload → Storage
                              │
                          Insert → tabela documents
```

## Arquivos envolvidos
- `supabase/functions/google-drive-sync/index.ts` — nova Edge Function
- `src/components/AddDocumentDialog.tsx` — nova aba "Google Drive"
- `src/components/settings/IntegrationsTab.tsx` — atualizar card Google Drive
- `src/components/DriveFilePicker.tsx` — novo componente para listar/selecionar arquivos do Drive

## Pré-requisito
Antes de implementar, preciso conectar o conector Google Drive ao projeto. Isso será feito na primeira etapa da implementação.

