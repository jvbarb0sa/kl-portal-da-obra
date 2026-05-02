## Adicionar GSAP (core gratuito) ao projeto

Instalar GSAP como dependência npm padrão e integrar em três pontos: **Login (splash)**, **Social Hub (intro/hero)** e **Internal Dashboard (ScrollTrigger)**. Framer Motion permanece intacto onde já é usado (PageTransition, SuccessAnimation, Tour).

---

### 1. Dependência

- `bun add gsap` — pacote único, ~70KB gzipped, inclui plugins core gratuitos: **ScrollTrigger**, **Flip**, **Observer**, **ScrollToPlugin**, **TextPlugin**.
- Sem `.npmrc`, sem token, sem build step extra.

### 2. Hook utilitário compartilhado

Criar `src/hooks/useGsap.ts` com dois helpers:

- `useGsapContext(setupFn, deps)` — wrapper sobre `gsap.context()` com cleanup automático no unmount (padrão recomendado pela GSAP para React).
- `useScrollReveal(ref, options)` — atalho declarativo para revelar elementos com ScrollTrigger ao entrar na viewport (fade + translateY 20px, duração 0.6s, ease `power2.out`).

Registro de plugins centralizado em `src/lib/gsapSetup.ts`:
```ts
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
```
Importado uma vez em `main.tsx`.

### 3. Login — Splash animado

Em `src/pages/Login.tsx`:
- Timeline GSAP no mount: logo KL aparece com `scale 0.9 → 1` + fade (0.5s), depois título desliza de baixo (0.4s, stagger 0.08s nas linhas), por fim o card de form com fade + Y10.
- Sem ScrollTrigger aqui — só timeline única.
- Respeita `prefers-reduced-motion` via `gsap.matchMedia()`.

### 4. Social Hub — Intro/Hero

Em `src/pages/internal/InternalSocialHub.tsx`:
- Timeline de entrada: header (título + descrição) com clip-reveal de baixo para cima, seguido por stagger nos cards de criativos (0.08s entre cada, fade + Y16).
- Quando o usuário rola, ScrollTrigger revela seções subsequentes com fade-in suave (mesmo padrão `useScrollReveal`).
- Tela de "Acesso restrito" (Joao/Lucas) **não** recebe animação — entra direto.

### 5. Internal Dashboard — ScrollTrigger

Em `src/pages/internal/InternalDashboard.tsx`:
- Aplicar `useScrollReveal` nos blocos principais conforme entram na viewport: `SmartKpiCard` (stagger no grid), `AnalyticsInsightsPanel`, `InternalActivityFeed`, `MiniGantt`, `PendingDecisions`.
- `ScrollTrigger.batch()` para performance — anima em lotes de 4 conforme entram, não um a um.
- Trigger fires once (`once: true`) para não repetir ao rolar de volta.

### 6. Coexistência com Framer Motion

- **Não tocar** em: `PageTransition.tsx`, `SuccessAnimation.tsx`, `ClientTour.tsx`, animações de Dialog/Sheet do Radix.
- Regra: GSAP para timelines/scroll, Framer Motion para transições de rota e micro-interações já existentes.
- Documentar no `DESIGN_SYSTEM.md` a divisão de responsabilidades.

### 7. Acessibilidade & performance

- Todas as timelines envolvidas em `gsap.matchMedia({ "(prefers-reduced-motion: no-preference)": ... })` — usuários com motion reduzido veem tudo estático.
- `will-change` aplicado via GSAP automaticamente; removido no fim da animação para liberar GPU.
- Cleanup garantido com `gsap.context()` para evitar memory leaks em rota dinâmica.

### 8. Memória do projeto

Adicionar `mem://documentation/animation-system` documentando:
- GSAP (core) para timelines complexas, ScrollTrigger, splash/intros.
- Framer Motion para PageTransition, dialogs animados, Tour.
- Tailwind transitions para hover/active de cards e botões (regra recém-padronizada).

### 9. Validação

- Testar no preview: `/login`, `/internal/social-hub`, `/internal/dashboard`.
- Verificar console: nenhum warning de plugin não registrado.
- Verificar bundle: rodar build e confirmar que GSAP entra em chunk próprio (manualChunks pode receber regra para `node_modules/gsap` se ficar pesado).

---

### Detalhes técnicos

**Arquivos novos:**
- `src/lib/gsapSetup.ts`
- `src/hooks/useGsap.ts`

**Arquivos editados:**
- `src/main.tsx` (import do setup)
- `src/pages/Login.tsx`
- `src/pages/internal/InternalSocialHub.tsx`
- `src/pages/internal/InternalDashboard.tsx`
- `vite.config.ts` (manualChunk opcional para `gsap`)
- `DESIGN_SYSTEM.md`
- `package.json` (via `bun add gsap`)

**Não vou:**
- Instalar plugins premium (Club GreenSock).
- Remover Framer Motion.
- Animar tabelas de dados, formulários ou componentes financeiros (risco de distrair em telas operacionais).
