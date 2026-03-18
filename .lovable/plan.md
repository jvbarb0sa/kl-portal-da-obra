

## Plano: Animações de Transição nos Onboardings

Adicionar animações de slide/fade entre steps nos dois componentes de onboarding (`ClientOnboarding` e `InternalOnboarding`).

### Abordagem

Usar CSS transitions com estado de direção (`next`/`prev`) para criar um efeito de slide horizontal com fade:

- **Avançar**: conteúdo sai deslizando para a esquerda e o novo entra pela direita
- **Voltar**: conteúdo sai deslizando para a direita e o novo entra pela esquerda
- Transição de ~300ms com `ease-out`

### Implementação

1. **`src/components/ClientOnboarding.tsx`** — já tem estado `direction` mas não usa. Adicionar:
   - Estado `animating` para controlar classe CSS durante transição
   - Ao trocar step: setar `animating=true`, após timeout trocar step e inverter animação de entrada
   - Wrapper do conteúdo com classes condicionais de `opacity`, `translateX` e `transition`

2. **`src/components/InternalOnboarding.tsx`** — mesmo tratamento:
   - Adicionar estado `direction` (não existe ainda) e `animating`
   - Mesma lógica de transição

3. **`tailwind.config.ts`** — adicionar keyframes `slide-in-left`, `slide-in-right`, `slide-out-left`, `slide-out-right` (alguns já existem no contexto de animações). Alternativamente, usar classes inline de `transition` + `transform` + `opacity` sem keyframes customizados, mantendo simplicidade.

### Técnica preferida (inline transitions, sem keyframes extras)

Usar um wrapper `<div>` ao redor do conteúdo do step com:
```
className={`transition-all duration-300 ease-out ${
  animating 
    ? direction === 'next' ? 'opacity-0 translate-x-8' : 'opacity-0 -translate-x-8'
    : 'opacity-100 translate-x-0'
}`}
```

Fluxo: `animating=true` → 150ms → troca step + `animating=false` (entrada com fade-in do lado oposto).

