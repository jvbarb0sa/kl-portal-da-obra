

## Redesign do AudioPlayer no Chat

### Referência
A imagem mostra um player de áudio premium com: botão play/pause circular escuro, timer com contagem, waveform com barras que mudam de cor (azul) conforme o progresso, e um botão de velocidade "1x" à direita.

### Mudanças em `src/components/chat/MessageBubble.tsx` — componente `AudioPlayer`

**Visual atual**: Botão play + waveform com 32 barras finas + duração embaixo. Sem controle de velocidade.

**Novo visual**:
- Aumentar a área do player para `min-w-[260px]`
- Botão play/pause: círculo 44px, fundo escuro sólido (`#1a1a1a`) para mensagens recebidas, branco semitransparente para enviadas — ícone preenchido centralizado
- Timer: fonte mono bold `text-[14px]`, cor azul quando tocando, cinza quando parado — posicionado entre o botão e a waveform
- Waveform: **48 barras** mais estreitas (2px), altura 4-24px, com gradiente de cor — barras preenchidas em azul vibrante (`#3b82f6`), barras futuras em cinza claro. A área preenchida usa highlight sutil de background para efeito de "faixa tocada"
- Botão de velocidade `1x` / `1.5x` / `2x`: cápsula arredondada à direita, cicla entre velocidades ao clicar
- Remover a duração embaixo — integrar no timer inline

### Implementação
1. Adicionar state `playbackRate` (1, 1.5, 2) ao `AudioPlayer`
2. Ao clicar no botão de velocidade, ciclar e aplicar `audioRef.current.playbackRate = rate`
3. Aumentar `BAR_COUNT` para 48
4. Redesenhar layout: `flex items-center gap-3` com botão → timer → waveform → speed
5. Barras preenchidas: azul `#3b82f6`, barras futuras: `#d1d5db` (recebidas) ou `rgba(255,255,255,0.2)` (enviadas)
6. Timer mostra tempo atual quando tocando, duração total quando parado

### Arquivo modificado
- `src/components/chat/MessageBubble.tsx` (apenas o componente `AudioPlayer`, ~lines 50-141)

