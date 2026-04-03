

## Refinamento visual do painel CGU

O painel atual tem problemas: campos key-value sem hierarquia visual, seção de "Quadro Societário" mostrando traços vazios, accordion rows sem feedback visual de estado, e falta de polish geral.

### Mudanças em `src/components/CguPanel.tsx`

**1. Accordion rows com melhor feedback visual**
- Background sutil (`bg-muted/30`) na row ativa/expandida
- Transição suave no conteúdo expandido com `overflow-hidden` e animação
- Separador visual mais refinado entre header e conteúdo

**2. Campos key-value redesenhados**
- `Field` component: label e valor em layout vertical (label em cima, valor embaixo) dentro de um grid de 2 colunas em vez de `flex justify-between` inline
- Tipografia mais limpa: label em `text-[11px] text-muted-foreground font-medium` (sem uppercase gritante), valor em `text-sm text-foreground`

**3. Seção "BrasilAPI / CGU" com header mais elegante**
- Trocar o `text-[10px] font-bold uppercase tracking-wider` por um label discreto com linha horizontal (estilo separator com texto)
- Quadro Societário: renderizar como chips/tags com nome e qualificação, filtrar items vazios

**4. Badge de validação cruzada**
- Mais compacto, ícone menor, texto single-line quando possível

**5. Seção expandida: visual de "card interno"**
- Conteúdo expandido com `bg-muted/20 rounded-[6px] mx-2 mb-2 p-3` para dar separação visual do header

**6. Estados vazios**
- "Quadro Societário" com items sem nome: filtrar antes de renderizar (evitar os traços `—`)
- Mensagens de "nenhum encontrado" com ícone contextual sutil

### Detalhes técnicos
- Arquivo unico: `src/components/CguPanel.tsx`
- Manter toda a lógica de dados e tipos existente
- Seguir o design system: `rounded-[6px]`, cores semânticas apenas para alertas, tipografia tabular para números

