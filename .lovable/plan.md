# Padronizar estado ativo das tabs de Projetos

## Problema
Em `Projetos`, as tabs (Todos / Concluídos / etc.) usam `bg-secondary` (cinza claro) no estado ativo, destoando do restante do painel (Agenda, Custos, Chat) que já usa fundo preto sólido (`bg-foreground text-background`).

## Mudança
Arquivo: `src/components/projects/ProjectStatusTabs.tsx`

- Estado ativo do botão: trocar `bg-secondary text-foreground font-medium` por `bg-foreground text-background font-medium`.
- Badge de contagem no estado ativo: trocar `text-muted-foreground` por `text-background/70` para manter contraste e legibilidade sobre o fundo preto.
- Manter inalterado: estado inativo, alturas, raio 6px, densidade e tipografia.

## Resultado
Tabs de Projetos passam a seguir o mesmo padrão Linear/Vercel já aplicado em Agenda e Custos: ativo preto sólido, inativos em muted.