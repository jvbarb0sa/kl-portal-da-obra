---
name: KL Control Mobile Directive (Master)
description: Diretriz mobile-first oficial do KL Control. Princípio central (4 perguntas), regras gerais (preservar/não fazer), hierarquia curta por tela, regras de cards/badges/empty states/tabs/CTAs/ritmo vertical, e checklist final por tela. Vale para todo /client/* e /internal/* em viewport mobile.
type: design
---

# KL Control — Diretriz Mobile-First (Master)

Refinar o mobile como produto nativo, operacional, premium. **Não tratar como desktop espremido.**

## Princípio central — 4 perguntas

Toda tela mobile deve responder pelo menos uma:
1. O que está acontecendo?
2. O que depende de mim?
3. Onde vejo minha obra?
4. Como falo com a KL?

## Preservar
- Identidade visual atual · dark mode atual · tokens DS · laranja KL como accent
- Bottom-nav cliente: Resumo · Obras · Aprovações · Chamados · Mais
- Ausência total de financeiro em `/client/*`

## Não fazer
- Não redesenhar do zero · não inventar paleta · não criar componentes fora do DS
- Não aumentar cards · não usar vazio como sofisticação · não virar landing page
- Não usar efeito decorativo para parecer premium · não criar cara de template
- Não deixar mobile parecer desktop espremido

## Hierarquia curta (por tela)
```
Header compacto → Título claro → Resumo/ação principal → Conteúdo essencial → Ação secundária
```
Evitar: header grande, título gigante, subtítulo longo, card enorme, outro card enorme, empty state gigante.

## Títulos
- Grandes APENAS em: Resumo (home), 1ª tela de onboarding, estado principal.
- Reduzir em: Obras, Aprovações, Chamados, Conta, Configurações, Documentos, Atualizações.

## Cards
- Compacto, escaneável, útil. Card só ocupa muito espaço se entrega muita clareza.
- Card de obra deve priorizar: Nome · Status · Progresso · Etapas concluídas · Prazo restante · Saúde · Ver obra.
- Nada decorativo.

## Bottom navigation
- Máximo 5 itens · active state claro mas não gritante · pill ativo leve · safe-area
- Badge só com pendência real.

## Badges
- Permitidos: Aprovações (pendências), Chamados (respostas novas), Resumo (notificações importantes).
- Proibidos: NEW, HOT, BETA, decorativo, número sem significado.

## Empty states
Estrutura: ícone pequeno · título direto · texto curto · CTA quando houver próxima ação.
- Não ocupar tela inteira sem necessidade · sem texto longo · sem ícone gigante · sem repetir o título.

## Tabs e filtros
- Leves, sem caixa com borda pesada. Active state sutil.
- Filtros só quando ajudam. Scroll-X permitido APENAS para tabs longas (e ainda assim preferir wrap).

## CTAs por tela
- Chamados → "Abrir chamado"
- Aprovações → "Ver pendências / Aprovar / Reprovar com motivo"
- Obras → "Ver obra"
- Resumo → "Ver atualizações / Ver obra"
- Não espalhar CTAs · laranja é raro · secundário é ghost/outline.

## Ritmo vertical
Reduzir: padding excessivo, gaps grandes, cards muito altos, headers inflados, empty enormes.
Manter: toque confortável, leitura clara, separação entre blocos, safe-area.
Regra: **mais conteúdo útil por tela, menos decoração.**

## Dark mode mobile
Não refinar agora — apenas garantir contraste correto, laranja como accent, bordas sutis, cards sem peso.

## Refino tela por tela (escopo cliente)
- **Resumo:** reduzir card principal, evitar bloco gigante, mostrar pendências/obra/última atualização eficiente, tom calmo.
- **Obras:** card mais escaneável, progresso claro, CTA bem posicionado, menos borda pesada.
- **Aprovações:** empty state menor, filtros leves, status claros, sem excesso de borda.
- **Chamados:** CTA principal forte, empty útil, menos vazio, linguagem objetiva.
- **Mais/Conta:** evitar layout desktop, reduzir cards grandes, seções curtas, ações de conta no fim.

## Checklist final (validar antes de fechar tela)
1. Parece nativa de mobile?
2. Entende em 3 segundos?
3. Ação principal clara?
4. Cards menores e mais úteis?
5. Bottom-nav não domina?
6. Empty states compactos?
7. Títulos não exagerados?
8. Tabs não parecem desktop?
9. Laranja controlado?
10. Respeita DS?
11. Nada parece IA-template?
12. Nada parece desktop espremido?

## Direção final
**Parecer:** rápido, claro, compacto, premium, operacional, confiável, feito para uso real.
**Não parecer:** dashboard espremido, template mobile, app genérico, landing escura, UI decorativa, produto IA.

> Refinar com precisão · cortar peso visual · aumentar clareza · deixar nativo.
