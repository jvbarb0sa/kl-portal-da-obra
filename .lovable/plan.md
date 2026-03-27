

# Plano: Melhorar UI/UX da Timeline do Projeto

## Visao geral

A timeline atual e funcional mas visualmente plana — icones pequenos, sem separacao temporal, sem hover feedback, e conteudo denso sem hierarquia clara. Vamos eleva-la ao nivel premium do design system com agrupamento por data, cards com hover, icones maiores com cor semantica, e animacoes sutis.

## Mudancas planejadas

### 1. Agrupamento por data
Agrupar entradas por dia (ex: "15 abr 2026", "12 abr 2026") com separadores visuais — label de data em uppercase com linha horizontal, similar ao chat `DateSeparator`.

### 2. Cards com elevacao e hover
Cada entrada vira um card leve (`bg-card rounded-lg border border-border/50`) com `hover:border-border hover:shadow-sm` para feedback tactil. Remove o layout atual de linha vertical + dot.

### 3. Icones semanticos maiores com cor
- Etapa concluida: verde esmeralda com `CheckCircle2`
- Etapa iniciada: laranja KL com `Layers`
- Atualizacao: azul info com `MessageSquare`
- Documento: slate com `FileText`
- Checklist: verde com `CheckSquare`
- Chamada: navy com `Phone`

Icone em circulo de 32px com fundo colorido sutil (`bg-{color}/10`).

### 4. Badge de tipo inline
Substituir o label uppercase solto por um badge pill colorido (`rounded-full px-2 py-0.5 text-[10px]`) com cor correspondente ao tipo.

### 5. Filtros com estilo pill melhorado
Filtros atuais ja funcionam bem — refinar com `rounded-full` e transicao mais suave, padding levemente maior.

### 6. Visibilidade com badge discreto
Mover o indicador "Visivel/Interno" para um badge pill no canto superior direito do card em vez de alinhado com o titulo.

### 7. Expand/collapse para conteudo longo
Conteudo > 120 chars fica truncado com botao "Ver mais" inline para expandir sem sair do fluxo.

### 8. Comentarios com estilo refinado
Bloco de comentarios com fundo sutil (`bg-muted/30 rounded-md p-3`) em vez de border-left simples.

## Arquivo editado

| Arquivo | Acao |
|---|---|
| `src/components/UpdateTimeline.tsx` | Reescrever com novo layout |

## Detalhes tecnicos

- Agrupamento por dia usando `format(date, 'yyyy-MM-dd')` como chave de Map
- Reutiliza `format` do date-fns/ptBR ja importado
- Estado `expandedIds` (Set) para controlar cards expandidos
- Sem novas dependencias — tudo com Tailwind e lucide-react existentes
- Componente continua recebendo as mesmas props (retrocompativel)

