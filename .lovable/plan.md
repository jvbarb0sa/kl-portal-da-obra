

## Waveform fluida no AudioPlayer

### Problema
O progresso da waveform é atualizado via `onTimeUpdate` do `<audio>`, que dispara ~4x por segundo. Cada barra muda de cor abruptamente (`transition-colors duration-100`), causando um efeito travado/discreto.

### Solução
Substituir o `onTimeUpdate` por um loop de `requestAnimationFrame` que atualiza o progresso a ~60fps, e usar uma abordagem de gradiente contínuo em vez de colorir barras discretamente.

**Arquivo:** `src/components/chat/MessageBubble.tsx` (função `AudioPlayer`)

1. **RAF loop para progresso suave**: Quando `playing=true`, iniciar um `requestAnimationFrame` loop que lê `audioRef.current.currentTime` e atualiza `progress` continuamente. Cancelar o RAF ao pausar/desmontar.

2. **Progresso sub-bar com gradiente**: Em vez de cada barra ser 100% preenchida ou não, a barra na posição exata do progresso recebe uma opacidade parcial. Calcular `fillRatio` por barra para uma transição gradual:
   ```
   const barProgress = i / BAR_COUNT;
   const nextBar = (i + 1) / BAR_COUNT;
   // Totalmente preenchida, parcial, ou vazia
   ```

3. **Remover `onTimeUpdate`** (manter apenas para fallback de `onEnded`). O `onLoadedMetadata` permanece para capturar `duration`.

4. **Cleanup**: `useEffect` com dependência em `playing` para start/stop do RAF loop, com `cancelAnimationFrame` no cleanup.

### Resultado
Waveform com animação fluida a 60fps, sem saltos discretos entre barras.

