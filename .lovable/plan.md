

## Auditoria: o que tem cara de IA no Dashboard

Analisei o código inteiro do `InternalDashboard.tsx` linha por linha. Aqui está tudo que é genérico, templated, ou sem propósito real:

---

### 1. KPIs com trends fake (linhas 42-75)

**Problema**: Os valores `+4.2%`, `-2.1%`, `0` e o texto `vs. mês anterior` são **hardcoded e falsos**. Não existe cálculo real comparando meses. Isso é o padrão mais clássico de template SaaS — 4 cards com ícones coloridos, números grandes e setas de trend inventadas.

**Decisão**: Remover completamente as trends fake (setas, percentuais, "vs. mês anterior"). Se não há dado real, não mostrar. Mostrar só o valor bruto. Quando houver cálculo real, aí sim adicionar comparativo.

---

### 2. Grid de 4 KPIs simétrica (linhas 106-129)

**Problema**: 4 cards idênticos em grid, todos com o mesmo peso visual. É o layout mais comum de dashboard AI/template. Nenhum KPI domina — tudo tem a mesma importância.

**Decisão**: Criar tensão. O KPI mais importante (orçamento vs realizado, ou custos pendentes se houver alerta) deve dominar visualmente. Os outros são secundários. Não precisa ser 4 cards iguais.

---

### 3. Ícones decorativos nos KPIs (linhas 48, 56, 64, 72)

**Problema**: Ícones em quadrados coloridos (`bg-blue-50`, `bg-emerald-50`, `bg-amber-50`, `bg-red-50`) são puramente decorativos. Não comunicam nada que o label já não diga. É o padrão "SaaS starter kit".

**Decisão**: Remover os ícones dos KPIs. O número e o label são suficientes.

---

### 4. Animação staggered nos KPIs (linha 111)

**Problema**: `animation: fade-in 0.15s ease-out ${i * 0.06}s both` — animação sequencial de entrada. Parece demo, não ferramenta operacional.

**Decisão**: Remover. Dashboard operacional carrega instantâneo.

---

### 5. Seção "Próximas Reuniões" com ícone CheckCircle2 (linhas 250-277)

**Problema**: Reuniões agendadas estão sendo mostradas com um ícone de `CheckCircle2` (check azul). Reunião agendada não é "concluída". Além disso, cada reunião tem um quadrado azul decorativo — mesma linguagem de template.

**Decisão**: Simplificar. Reunião é texto + data. Remover ícone decorativo. Se a reunião é hoje, destacar. Se não, é lista simples.

---

### 6. Empty states centralizados com ícone grande (linhas 212-217, 256-259)

**Problema**: Ícone de 32px centralizado + texto genérico. Padrão clássico de "nenhum dado encontrado" de qualquer SaaS. Funciona mas é genérico.

**Decisão**: Manter funcional mas reduzir. Texto inline à esquerda, sem ícone grande centralizado. Dashboard vazio não precisa de cerimônia.

---

### 7. Título "Dashboard" + data por extenso (linhas 99-103)

**Problema**: "Dashboard" como título é genérico. A data capitalizada por extenso ocupa espaço sem valor operacional claro. Separador `border-b` abaixo é decorativo.

**Decisão**: Remover o título "Dashboard" — o usuário já sabe onde está (sidebar mostra). Manter a data se for útil operacionalmente, mas integrada de forma mais sutil. Remover o separador.

---

### 8. "Ver todos" link genérico (linha 137)

**Problema**: `Ver todos` é label fraco. Não diz o que muda ao clicar.

**Decisão**: Trocar para algo mais direto ou remover se a lista já mostra os projetos relevantes.

---

### Resumo das mudanças propostas

| # | O que | Ação |
|---|-------|------|
| 1 | Trends fake nos KPIs | Remover completamente |
| 2 | Grid 4 KPIs simétrica | Criar hierarquia — um domina |
| 3 | Ícones decorativos nos KPIs | Remover |
| 4 | Animação staggered | Remover |
| 5 | CheckCircle2 em reuniões | Simplificar, remover ícone |
| 6 | Empty states com ícone grande | Reduzir para texto inline |
| 7 | Título "Dashboard" + separador | Remover título e separador |
| 8 | "Ver todos" genérico | Renomear ou remover |

### Arquivos afetados
- `src/pages/internal/InternalDashboard.tsx`

Aguardando sua autorização para executar.

