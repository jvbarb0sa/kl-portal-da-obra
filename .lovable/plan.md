## Problema
No `ClientProjectCompactCard`, o CTA **"Ver obra →"** está escondido com `opacity-0 group-hover:opacity-100` — só aparece ao passar o mouse. Em telas touch e em scan visual normal, isso esconde a ação principal do card.

## Mudança
Arquivo: `src/components/clients/ClientProjectCompactCard.tsx` (linha ~248)

Remover o gate de hover do CTA, mantendo apenas o micro-movimento da seta no hover (que continua sendo um affordance sutil válido).

```diff
- <span className="flex items-center gap-1.5 text-[11px] font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
+ <span className="flex items-center gap-1.5 text-[11px] font-semibold text-primary shrink-0">
    Ver obra
    <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
  </span>
```

## Escopo
- Apenas esse componente.
- Não mexer em layout, cores, ou no rodapé "CONCLUÍDO".
- Não tocar em outros cards/lista (`ClientDashboard`, etc.) — eles já mostram suas ações.
