## Diagnóstico — Anti-IA / Editorial

O módulo Chat é o mais "decorado" do painel interno e ainda viola várias regras Core: gradientes navy, ícones brancos sobre gradiente, `rounded-xl`/`rounded-full` para containers, shadows decorativas (`shadow-sm`, `shadow-lg`), opacidades fracas (`/30`, `/40`, `/60`, `/70`), cores hardcoded (`#34c759`, `#e8472a`, `#ff9f0a`, `#e08a00`), pills com `borderRadius: 14px`, frosted glass (`backdropFilter: blur`) e contadores em `font-bold` sem `font-mono-data`.

### Violações por arquivo

**`ConversationList.tsx`**
- Pills de filtro com `borderRadius: 14px` e `shadow-sm` → quebrar regra de 6px e zero-shadow.
- Badge de unread `#e8472a` hardcoded e `rounded-full` → trocar por `bg-destructive` + `rounded-[6px]`.
- Search input com `borderRadius: 10px` → 6px.
- Empty state com `rounded-xl` `h-12 w-12` e `text-muted-foreground/30` → padronizar com `EmptyState` (52x52, `rounded-[6px]`, sem `/30`).
- Loader com `text-muted-foreground/40`.
- Headers de seção "Fixados/Recentes" em `text-muted-foreground/40`.

**`ChatArea.tsx` (header e painéis)**
- Avatar de grupo com `linear-gradient(navy, navy-light)` + ícone branco + `rounded-xl` + `shadow-sm` → substituir por bloco neutro `bg-muted` `rounded-[6px]` + ícone `text-foreground`, alinhado à versão mobile já refinada.
- Avatar direto `rounded-xl` + status dot `#34c759` hardcoded → `rounded-[6px]` + `bg-success` (token).
- Subtítulo "Online" com cor inline `#34c759` → token `text-success`.
- Subtítulo de membros em `text-muted-foreground/60` → `text-muted-foreground`.
- Badge de pin com cores `rgba(255,159,10,*)` e `#e08a00` hardcoded → token `text-warning` + sem fundo, ou `bg-warning/10`.
- Botões header `text-muted-foreground/60` `rounded-lg` `h-8 w-8` → manter `h-8 w-8` mas `rounded-[6px]` e remover opacidade fraca.
- Search bar com `backdropFilter: blur(8px)` e bg semi-transparente → bg sólido `bg-background`.
- Contadores `1/N` em search já usam `tabular-nums`; trocar para `font-mono-data` para coerência.
- Painel de pinned com `rgba(255,159,10,*)` e `border-l 3px #ff9f0a` → tokens `bg-warning/8` + `border-l border-warning` ou simplesmente `bg-muted` + `text-warning` na label.
- Botão flutuante "scroll to bottom" com `rounded-xl shadow-lg backdrop-blur` + bg semi → `rounded-[6px]` + `border border-border bg-card`, sem shadow.
- Typing indicator com `border-t border-border/30` e `text-muted-foreground/70` → tokens sólidos.
- Header altura `60px` inline → manter mas via class.

**`InternalChat.tsx` (mobile)**
- Avatar mobile direct com `rounded-full` → o resto do app usa `rounded-[6px]` para retângulos de avatar, mas a regra Core mantém círculos só para status. Avatares de pessoa podem permanecer redondos (padrão WhatsApp/Linear). Manter.
- Botões header mobile com `rounded-lg` → trocar para `rounded-[6px]`.

### Plano de execução (uma passada, sem redesign)

1. **`ConversationList.tsx`**
   - Filter pills: `h-7 rounded-[6px] border border-border` quando inativo, `bg-foreground text-background` quando ativo. Remover `shadow-sm` e `borderRadius: 14px`. Counter inline com `font-mono-data`.
   - Header total unread: `rounded-[6px]` + `bg-destructive text-destructive-foreground` + `font-mono-data`.
   - Search: `rounded-[6px]`, manter geometria.
   - Empty/loader: usar `text-muted-foreground` (sem `/30` `/40` `/60`); container `52x52 rounded-[6px] bg-muted`.
   - Section headers "Fixados/Recentes": `text-muted-foreground` (sem `/40`).
   - Botão "Nova conversa": `rounded-[6px]`, remover motion `scale 1.08`.

2. **`ChatArea.tsx` — header**
   - Substituir bloco com gradient navy por: grupo `h-9 w-9 rounded-[6px] bg-muted` com `HardHat h-4 w-4 text-foreground`; direct `UserAvatar h-9 w-9 rounded-full` + status dot `bg-success` (sem cor inline).
   - Título `text-[14px] font-semibold`.
   - Subtítulo: `text-[11px] text-muted-foreground` (sem `/60`); status online → `text-success`.
   - Botões pin/search/info: `h-7 w-7 rounded-[6px] text-muted-foreground hover:bg-muted hover:text-foreground`. Pin counter em `font-mono-data text-warning` sem background colorido (apenas `bg-warning/10` quando aberto).

3. **`ChatArea.tsx` — search/pinned/typing/scroll**
   - Search bar: `bg-background border-b border-border`, sem `backdropFilter`. Counter `font-mono-data`.
   - Pinned panel: trocar cores hardcoded por `bg-muted border-b border-border`; label `text-warning` `text-[10px] uppercase tracking-wider`; itens com `bg-card border border-border rounded-[6px]` (border-l warning opcional).
   - Botão scroll-bottom: `rounded-[6px] border border-border bg-card text-muted-foreground hover:text-foreground`, sem `shadow-lg`/`backdrop-blur`.
   - Typing indicator: `border-t border-border` (sem `/0.3`), texto `text-muted-foreground`.

4. **`InternalChat.tsx` — mobile**
   - Trocar `rounded-lg` dos botões de header (back/info) por `rounded-[6px]`.
   - Manter avatar redondo para pessoa (WhatsApp-like, alinhado ao desktop).

5. **Tokens novos (se necessário)**
   - Verificar se `--success` / `text-success` / `bg-success` e `text-warning` / `bg-warning` existem em `index.css` + `tailwind.config.ts`. Se não existirem, adicionar tokens semânticos para verde (online/sucesso) e amarelo (pinned/warning), evitando hardcodes futuros. (Confirmar na execução; reusar se já presentes.)

### Não-objetivos
- Não redesenhar bubble de mensagem, ChatInput, ThreadPanel ou InfoPanel (refino futuro).
- Não mexer em lógica de envio, presença, reactions, threads.
- Não introduzir novos componentes.

### Rubrica esperada (≥4/5)
- Densidade ✓ (header 60px mantido, controles 28px)
- Anti-IA ✓ (zero gradiente, zero shadow decorativo, zero hardcode de cor)
- Tokens semânticos ✓
- Tipografia ✓ (`font-mono-data` em todos números)
- Editorial ✓ (preserva arquitetura/fluxos)
