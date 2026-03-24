

## Remoção de Padrões "Cara de IA"

### O que será removido

Com base na disciplina de design já documentada no projeto e na análise do código, identifiquei os seguintes padrões genéricos de template AI/SaaS que precisam ser eliminados:

---

### 1. Animações staggered de entrada (fade-in sequencial)
**Onde**: `Login.tsx`, `ResetPassword.tsx`, `EmptyState.tsx`, `ClientOnboarding.tsx`, `InternalOnboarding.tsx`, `CreateProjectWizard.tsx`, `CreateClientDialog.tsx`

A função `stagger(i)` e classes `animate-stagger-fade`, `animate-hero-scale-in`, `animate-pill-slide`, `animate-success-circle`, `animate-success-draw` criam aquele efeito cascata de elementos aparecendo um a um — marca registrada de template AI. Dashboards e formulários operacionais devem carregar instantaneamente.

**Correção**: Remover todas as `style={stagger(N)}` e classes `animate-stagger-fade` / `animate-hero-scale-in`. Conteúdo aparece imediato. Manter apenas transições funcionais (ex: troca de step no wizard, feedback de erro).

### 2. `PageTransition` com framer-motion fade-in
**Onde**: `PageTransition.tsx` + todos os layouts que o usam

Cada mudança de página faz um fade-in de 180ms com translateY. Em um sistema operacional, isso é latência percebida sem valor.

**Correção**: Simplificar `PageTransition` para render direto dos children sem animação, ou remover o componente.

### 3. `hover:-translate-y-px` no ProjectCard
**Onde**: `ProjectCard.tsx` (linha 92)

O card "flutua" ao hover — padrão clássico de landing page SaaS.

**Correção**: Remover `hover:-translate-y-px`. Manter apenas a mudança de borda/shadow sutil que já existe.

### 4. Ícones decorativos gigantes em hero sections dos wizards
**Onde**: `CreateProjectWizard.tsx`, `CreateClientDialog.tsx`, `ClientOnboarding.tsx`, `InternalOnboarding.tsx`

Cada step tem um ícone 64-80px com fundo `bg-primary/10` centralizado + título + subtítulo. É o padrão "wizard genérico" de todo template AI.

**Correção**: Reduzir o hero icon para inline (24-32px max, sem fundo decorativo). Título e descrição ficam alinhados à esquerda, não centralizados. Remover as animações `animate-hero-scale-in`.

### 5. `EmptyState` com animações staggered
**Onde**: `EmptyState.tsx`

O ícone faz scale-in bounce e cada texto faz fade-in sequencial. Um empty state deve ser estático e limpo.

**Correção**: Remover todas as `style={{ animation: ... }}` do EmptyState.

### 6. Blur decorativo na página de Login
**Onde**: `Login.tsx` (linhas 247-248)

Os dois `div` com `bg-[hsl(6,100%,58%)]` e `blur-3xl` são efeitos decorativos genéricos.

**Correção**: Remover os dois divs de blur decorativo.

### 7. Gradientes `transition-all duration-[1.2s]` na barra de progresso
**Onde**: `ProjectCard.tsx` (linha 124)

Animação de 1.2s na barra de progresso — efeito "wow" desnecessário em dado operacional.

**Correção**: Reduzir para `duration-300` ou remover a transição.

### 8. Keyframes não-utilizados ou genéricos no CSS global
**Onde**: `src/index.css`

As keyframes `hero-scale-in`, `stagger-fade`, `success-draw`, `success-circle`, `pill-slide` e suas classes utilitárias servem apenas os padrões que estamos removendo.

**Correção**: Remover essas keyframes e classes `.animate-*` do CSS global.

---

### Arquivos modificados
- `src/index.css` — remover keyframes e classes de animação genéricas
- `src/components/PageTransition.tsx` — render direto sem animação
- `src/components/EmptyState.tsx` — remover animações staggered
- `src/pages/Login.tsx` — remover `stagger()`, blur decorativo
- `src/pages/ResetPassword.tsx` — remover `stagger()`
- `src/components/ProjectCard.tsx` — remover hover-lift e reduzir duration do progresso
- `src/components/CreateProjectWizard.tsx` — remover hero icons animados, alinhar à esquerda
- `src/components/CreateClientDialog.tsx` — mesmo tratamento
- `src/components/ClientOnboarding.tsx` — remover stagger-fade, hero-scale-in
- `src/components/InternalOnboarding.tsx` — mesmo tratamento

