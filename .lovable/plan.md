

## Audio Recorder & Waveform — Upgrade Premium

### Problema Atual
O `AudioRecorder` usa barras estáticas geradas com `Math.random()` a cada re-render — sem conexão real com o áudio. Visualmente fraco, sem dinamismo, sem impacto.

### Mudanças

**1. Waveform Dinâmica Real com Web Audio API (`AudioRecorder.tsx`)**
- Conectar o `MediaStream` a um `AnalyserNode` via `AudioContext`
- Usar `requestAnimationFrame` para ler `getByteFrequencyData()` em tempo real
- Renderizar ~40 barras que reagem ao volume/frequência do microfone em tempo real
- Barras com altura proporcional ao espectro de frequência — efeito "equalizador vivo"

**2. Visual Premium das Barras**
- Barras mais finas (2.5px) e mais numerosas (~40) para efeito denso
- Gradiente de cor nas barras: navy escuro na base → navy-light no topo, com opacidade proporcional à altura
- Transição CSS suave (`transition: height 80ms ease-out`) para movimento fluido
- Quando parado: barras colapsam para altura mínima (3px) com opacidade reduzida

**3. Indicador de Gravação Premium**
- Dot pulsante vermelho: adicionar glow sutil (`box-shadow: 0 0 8px rgba(232,71,42,0.5)`)
- Timer com peso visual maior (`font-semibold` → `font-bold`)

**4. Botões Refinados**
- Botão cancelar: hover com scale sutil
- Botão confirmar: adicionar `active:scale-95` para feedback tátil
- Ambos com `transition-all duration-150`

**5. Container Geral**
- Borda superior com gradiente sutil em vez de cor sólida
- Background do container de waveform com `backdrop-blur` sutil

### Arquivo
- `src/components/chat/AudioRecorder.tsx` — reescrita completa da visualização

### Implementação Chave
```text
MediaStream → AudioContext → AnalyserNode
                                  ↓
                    requestAnimationFrame loop
                                  ↓
                    getByteFrequencyData(dataArray)
                                  ↓
                    setState(barHeights) → render bars
```

Nenhum pacote externo necessário — tudo com Web Audio API nativa.

