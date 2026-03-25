

## Problema

O campo "Etapa atual" mostra "—" porque `project.currentStageId` não corresponde a nenhuma etapa carregada. O código atual faz `stages.find(s => s.id === project.currentStageId)` e, quando não encontra, exibe o fallback "—".

## Solução

Adicionar uma lógica de fallback inteligente para determinar a etapa atual quando `currentStageId` não resolve:

1. Primeiro, tenta encontrar pelo `currentStageId` (comportamento atual)
2. Se não encontrar, busca a primeira etapa com status `in_progress`
3. Se não houver nenhuma em andamento, busca a primeira etapa `pending`
4. Só exibe "—" se realmente não existir nenhuma etapa

## Arquivo alterado

**`src/pages/client/ClientProjectDetail.tsx`** — Substituir a linha:
```typescript
const currentStage = stages.find(s => s.id === project.currentStageId);
```
por:
```typescript
const currentStage = stages.find(s => s.id === project.currentStageId)
  || stages.find(s => s.status === 'in_progress')
  || stages.find(s => s.status === 'pending');
```

Isso garante que o cliente sempre veja uma etapa relevante, mesmo que o `currentStageId` do projeto esteja desatualizado ou não corresponda às etapas existentes.

