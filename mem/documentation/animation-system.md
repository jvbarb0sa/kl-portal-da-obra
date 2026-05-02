---
name: animation-system
description: Camadas de animação do projeto — quando usar GSAP, Framer Motion ou Tailwind transitions
type: design
---

Três camadas de animação coexistem no projeto. Use a certa para cada caso.

**GSAP (core gratuito)** — `src/lib/gsapSetup.ts` registra apenas ScrollTrigger.
- Use para: timelines complexas sequenciadas, splash/intro de páginas, ScrollTrigger reveals.
- Helpers: `useGsapContext` (cleanup automático via gsap.context) e `useScrollReveal` (fade+Y20 em batch).
- Ambos respeitam `prefers-reduced-motion` e fazem bail-out.
- Plugins premium (Club GreenSock) não são permitidos — sem token.

**Framer Motion** — já existente.
- Use para: PageTransition, SuccessAnimation, ClientTour, Dialogs do Radix, micro-animações já implementadas.
- Não substituir o que já funciona.

**Tailwind transitions** — padrão para hover/active.
- `transition-[border-color,background-color] duration-[120ms] ease-out hover:border-border/80 hover:bg-muted/40` em cards.
- `active:translate-y-[1px]` em botões. Nunca `hover:translate-y` em containers.

**Regra de coexistência**: nunca aplicar GSAP e Framer Motion no mesmo elemento — gera flicker (ambos setam opacity/transform). Se o componente já usa `motion.div` com `initial/animate`, não envolver em `useScrollReveal`.

Integrações ativas hoje: Login (timeline splash), Social Hub (hero intro + reveal de KPIs/estados).
