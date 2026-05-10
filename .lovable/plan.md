## Problema

A `/client/weekly-summary` foge do wireframe das outras páginas do portal:

- usa wrapper estreito `mx-auto max-w-3xl` (todas as outras são full-width)
- padding `p-5 md:p-7` (padrão é `md:p-8`)
- header sem o divisor `border-b pb-3` que todas as outras têm
- título com subtítulo em `font-mono-data` (padrão é `text-[12px] text-muted-foreground`)
- rodapé técnico ("Resumo gerado a partir do andamento físico das obras.") que mais nenhuma página tem

## Padrão das outras páginas (Tickets, Timeline, Team, Documents, Projects)

```tsx
<div className="p-5 md:p-8 space-y-4">
  <motion.div {...fadeUp}
    className="flex items-end justify-between border-b border-border pb-3">
    <div>
      <h1 className="text-[15px] font-semibold text-foreground tracking-tight">{Título}</h1>
      <p className="text-[12px] text-muted-foreground mt-0.5">{subtítulo}</p>
    </div>
    <div className="flex items-center gap-4">
      {/* KPIs inline em font-mono-data + botão de ação primária */}
    </div>
  </motion.div>

  {/* conteúdo */}
</div>
```

## Mudanças em `src/pages/client/ClientWeeklySummary.tsx`

1. **Wrapper:** trocar `mx-auto flex w-full max-w-3xl flex-col gap-5 p-5 md:p-7` por `p-5 md:p-8 space-y-4` (full-width, mesmo do resto). Remover o `min-h-full w-full bg-background` externo redundante (o `ClientLayout` já dá fundo).
2. **Header:** virar o mesmo bloco `flex items-end justify-between border-b border-border pb-3`:
   - Título: **"Resumo semanal"** (alinhar ao label do sidebar) em `text-[15px] font-semibold tracking-tight`
   - Subtítulo: `text-[12px] text-muted-foreground mt-0.5` com o intervalo, ex. `Esta semana · 12–18 mai`
3. **Cluster direito:** alinhar à direita um KPI em `font-mono-data text-[12px]` (`X em destaque · Y pendentes com você`) + os dois botões de navegação `‹` `›` agora em `h-8 w-8` para combinar com a densidade dos outros headers (eles eram `h-7`).
4. **Rodapé:** remover a linha `Resumo gerado a partir…` (ruído; nenhuma outra página do portal tem isso).
5. **Mantém intactos:** os 4 blocos `SummaryBlock` (avançou / em andamento / depende de você / próximos passos) e a lógica de cálculo. Só o shell muda.

## Resultado

Visualmente o **Resumo semanal** passa a ser indistinguível das outras páginas do portal cliente em densidade, padding, divisor de header, tipografia e largura. Continua respondendo às mesmas 7 perguntas da Camada de Clareza Operacional, sem nada financeiro.
