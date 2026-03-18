

## Plano: Upload de Documentos Funcional com Preview

### O que será feito

Adicionar botão "Enviar Documento" na página de documentos do cliente, com Dialog para upload de arquivo local (via input file), preview do arquivo selecionado, seleção de tipo e projeto, e inserção reativa na lista.

### Implementação

#### 1. `src/stores/projectStore.ts` — Adicionar documents ao store

- Importar `documents as mockDocuments` do mock
- Adicionar `let documents: ProjectDocument[]` ao state reativo
- Expor no hook `useProjectStore` → `{ projects, calls, comments, documents }`
- Adicionar getter `getStoreDocuments()`
- Criar mutation `addDocument(data)` que gera ID, cria object URL para preview, adiciona ao array e emite

#### 2. `src/pages/client/ClientDocuments.tsx` — Dialog de upload

- Trocar import estático por `useProjectStore`
- Adicionar botão "Enviar Documento" no header (Button existente)
- Dialog com:
  - Input file (aceita PDF, imagens, docs)
  - Preview: se imagem, mostra thumbnail; se PDF/outro, mostra ícone + nome do arquivo
  - Campo nome do documento (auto-preenchido com nome do arquivo)
  - Select de tipo (contrato, técnico, relatório)
  - Select de projeto (projetos do cliente c1)
- Ao salvar: `addDocument(...)` → toast → fecha dialog → documento aparece na lista filtrada

#### 3. `src/components/DocumentList.tsx` — Preview inline

- Se o documento tem `url` que é um blob/object URL (começa com `blob:`), mostrar thumbnail clicável ao lado do ícone para imagens
- Manter layout existente, apenas enriquecer o ícone com preview quando disponível

### Arquivos editados

- `src/stores/projectStore.ts` — adicionar documents + addDocument
- `src/pages/client/ClientDocuments.tsx` — dialog de upload + usar store
- `src/components/DocumentList.tsx` — preview de imagem quando disponível

### Componentes reutilizados

Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Button, Input, Label, Select, SelectTrigger, SelectValue, SelectContent, SelectItem, useToast

