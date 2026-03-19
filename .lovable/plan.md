

## Redesign do Dashboard — Tirar a "cara de IA"

### Diagnóstico

O dashboard atual sofre de problemas clássicos de UI gerada por IA:
- KPI cards todos idênticos, sem hierarquia — parecem gerados por template
- Seção de projetos é uma lista genérica com muitos elementos em linha (badge, barra, valor, %) — poluído
- Coluna direita com cards de alerta e reuniões sem personalidade
- Tipografia uniforme demais — tudo é `text-sm`, `text-xs`, sem contraste de peso
- Uso excessivo de `uppercase tracking-wider` nos headers — padrão AI-generated
- Falta de breathing room, assimetria intencional e detalhes craft

### Mudanças

**`src/pages/internal/InternalDashboard.tsx`** — Rewrite completo do layout:

1. **Header com contexto**: Saudação personalizada ("Bom dia, Karla") + data atual em mono, em vez de "Dashboard / Visão geral das operações" genérico

2. **KPI cards com hierarquia diferenciada**:
   - O primeiro KPI (Orçamento Total) ganha destaque visual — span 2 colunas no mobile, tipografia maior
   - Remover os ícones genéricos dentro de quadradinhos coloridos (screams AI)
   - Valores mono com `tabular-nums`, labels em sentence case (não UPPERCASE)
   - Trend: apenas o ícone + valor, sem pill/badge — mais sutil e editorial

3. **Tabela de projetos redesenhada**:
   - Trocar lista de links por uma table real com `<table>` semântico
   - Colunas: Obra | Empresa | Etapa | Progresso | Orçamento
   - Status indicator: dot colorido antes do nome (não badge separado)
   - Progress bar inline na coluna de progresso
   - Remover header "PROJETOS" uppercase — usar "Obras em andamento" em sentence case
   - Hover com bg sutil, sem shadow changes

4. **Coluna direita — mais craft**:
   - Alertas: Remover o card wrapper, usar itens com border-left vermelho diretamente
   - Reuniões: Mostrar dia da semana + hora em vez de apenas data, usar separador visual entre itens
   - Remover ícones decorativos genéricos (CheckCircle2 dentro de quadradinhos)

5. **Micro-detalhes anti-IA**:
   - Remover animações `fade-in` staggered nos KPIs (grita AI)
   - Padding assimétrico intencional (p-6 no topo, p-5 nos lados)
   - Um separador fino entre header e conteúdo principal
   - Texto "Atualizado agora" em cinza claro no canto do header

### Arquivos alterados
- `src/pages/internal/InternalDashboard.tsx` — rewrite do componente

Nenhuma mudança em CSS, stores ou tipos necessária.

