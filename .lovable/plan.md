## Objetivo

Substituir as 4 zonas independentes do `/client/dashboard` (`DashboardQuickAccess` + `DashboardNextAction` + `DashboardTodayCard` + `DashboardPendingActions`) por **um único hero card** que responde, em hierarquia clara, à pergunta Apple: *"O que importa agora?"*

## Diagnóstico do que existe

Hoje as 4 zonas se sobrepõem semanticamente:

| Zona              | Conteúdo principal                          | Sobreposição                          |
|-------------------|---------------------------------------------|---------------------------------------|
| QuickAccess       | KPIs Obras/Equipe/Docs/Cronograma           | "Aprovações" repetido em 3 zonas      |
| NextAction        | 1 recomendação (top approval ou near-done)  | Repete o primeiro item de Pendências  |
| TodayCard         | Status + última atualização + próximo passo | Repete dados do Spotlight             |
| PendingActions    | Lista de approvals pendentes                | Mesma fonte de dados de NextAction    |

Resultado: 4 títulos, 4 caixas, mesma informação fragmentada. Não há *uma* resposta — o cliente precisa varrer 4 blocos.

## Solução: `DashboardHeroCard`

Um único componente com 4 camadas verticais, da mais importante para a menos:

```text
┌──────────────────────────────────────────────────────────────┐
│ Próxima decisão                            aguardando há 2d  │  eyebrow
│                                                              │
│ Aprovar "Layout do hall"                       [ Decidir → ] │  primary
│ Sua decisão libera a próxima etapa: Forro.                   │
├──────────────────────────────────────────────────────────────┤
│ ● Em andamento  ·  última atualização: Concretagem · há 2d   │  status line
├──────────────────────────────────────────────────────────────┤
│ Mais 2 pendências                                            │  (só se >1)
│   Aprovar "Cores externas"  · Edifício Aurora        há 5d → │
│   Aprovar "Iluminação"      · Edifício Aurora        há 1d → │
├──────────────────────────────────────────────────────────────┤
│ Obras · Documentos · Cronograma · Equipe                     │  footer nav
└──────────────────────────────────────────────────────────────┘
```

### Comportamento por estado

- **Com aprovação pendente**: primary = a mais antiga, com CTA `Decidir`. Eyebrow mostra urgência (`aguardando há Nd`). Lista compacta com até 3 demais pendências; overflow leva a `/client/approvals`.
- **Sem aprovação, mas obra em reta final (≥80%)**: primary = "Acompanhar a reta final de {obra}", CTA `Ver obra`, tom calmo.
- **Tudo tranquilo**: primary = "Nada depende de você agora." com `CheckCircle2`, CTA secundário `Ver atualizações`. Sem lista de pendências.

### Footer nav

Em vez de 4 KPI chips com números inflados (Obras=1, Equipe=1, etc. — números fracos), uma tira sóbria de 4 links inline (texto + chevron), sem caixinhas, sem números. Acesso rápido sem inflar a tela.

## Arquivos

- **Novo**: `src/components/client-dashboard/DashboardHeroCard.tsx` (consolida lógica de NextAction + PendingActions + status row do TodayCard + nav simplificada do QuickAccess)
- **Editado**: `src/pages/client/ClientDashboard.tsx` (remove os 4 imports e blocos, insere `<DashboardHeroCard />`)
- **Mantidos como código morto** (não removidos agora — podem ser usados em outras telas ou rollback fácil): `DashboardQuickAccess.tsx`, `DashboardNextAction.tsx`, `DashboardTodayCard.tsx`, `DashboardPendingActions.tsx`

## Detalhes técnicos

- Reusa `useApprovals`/query `approvals-pending-list` já cacheada (mesma key, sem chamada extra)
- Reusa `getStoreProjects`, `getProjectStages`, `getProjectProgressWithChecklist`
- Sem novo motion: um único fade-in alinhado ao `pageMotion` da página
- Sem `font-mono-data` em narrativa, sem uppercase eyebrow, glifos de status onde houver cor

## Atualização de baseline

Após confirmação do refino, atualizo `mem://design/client-portal-baseline` para refletir o dashboard consolidado em hero único (substitui a regra "dashboard denso com 5 cards").

## Não-objetivos

- Não mexo no Spotlight (já refinado) nem no Activity Feed nem no MiniGantt
- Não mexo na sidebar, header, ou CommandPalette (itens 4 e 5, sessões separadas)
- Não tokenizo escala tipográfica (item 6, sessão separada)
