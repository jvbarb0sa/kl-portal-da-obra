

## Animação de Saída do AudioRecorder

### Problema
O `AudioRecorder` é removido abruptamente quando `recording` muda para `false` — sem nenhuma transição de saída.

### Solução
Como o componente é desmontado condicionalmente (`if (recording) return <AudioRecorder />`), não é possível usar CSS puro para animar a saída. A solução é adicionar um estado de "saindo" dentro do componente que atrasa a desmontagem.

### Mudanças

**1. `AudioRecorder.tsx` — Estado de exit animation**
- Adicionar estado `exiting` (boolean, default false)
- Quando `onCancel` ou `onRecorded` são chamados, setar `exiting = true` e aplicar classe `animate-fade-out-down`
- Após a animação terminar (~200ms via `onAnimationEnd` ou `setTimeout`), chamar o callback real

**2. `tailwind.config.ts` + `src/index.css` — Novo keyframe**
- Adicionar keyframe `fade-out-down`: opacity 1→0, translateY 0→10px
- Adicionar animation `animate-fade-out-down: fade-out-down 0.2s ease-in forwards`

### Arquivos
- `src/components/chat/AudioRecorder.tsx`
- `tailwind.config.ts`
- `src/index.css`

