

## Redesign dos Cards de Acesso Rápido do Dashboard Cliente

### Problema
Os cards de acesso rápido ("Obras", "Agendadas", "Profissionais", "Docs") no `DashboardQuickAccess` estão visualmente básicos e desalinhados com a estética premium do KL Control.

### Solução
Redesenhar o componente `DashboardQuickAccess` com um layout de **grid horizontal de chips compactos** no topo (estilo summary strip) + lista vertical simplificada para ações secundárias.

### Mudanças

**1. Arquivo: `src/components/client-dashboard/DashboardQuickAccess.tsx`**
- Separar os itens em dois grupos:
  - **KPI chips** (Obras, Profissionais/Equipe, Docs, Agendadas) — renderizados como cards compactos em grid 2x2 ou row horizontal
  - **Ações com CTA** (Solicitar chamada, Enviar documento) — botões de ação com destaque primary
- Cada chip KPI terá:
  - Ícone em container `bg-white` (light) com `rounded-[6px]`
  - Label em `uppercase tracking-wide` com `text-muted-foreground` (10px, bold)
  - Valor numérico grande em `font-mono-data` (22-26px, semibold)
  - Hover com translate-y sutil
- Cards com ação (Solicitar, Enviar) terão um botão `bg-primary text-primary-foreground` ao lado
- Layout responsivo: grid 2x2 no mobile, row horizontal no desktop

**2. Arquivo: `src/pages/client/ClientDashboard.tsx`**
- Mover o `DashboardQuickAccess` da Zona 3 (grid lateral) para uma **nova faixa horizontal** entre a Hero (Zona 1) e o Spotlight (Zona 2), funcionando como um summary strip de acesso rápido
- Ajustar o grid da Zona 3 para ocupar largura total sem a coluna lateral de 320px

### Resultado Visual
Os chips seguirão o padrão das imagens de referência: fundo `bg-card`, borda `border-border`, ícone em container branco, label uppercase pequena, número grande, e botão CTA laranja/primary quando aplicável — alinhado com os tokens do design system (border-radius 6px, sem sombras, paleta Black Haze).

