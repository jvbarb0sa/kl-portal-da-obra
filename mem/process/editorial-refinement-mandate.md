---
name: Editorial Refinement Mandate
description: Modo operacional obrigatório — atuar como editor de produto refinando o MVP existente, NUNCA como gerador criativo livre. Preservar arquitetura, fluxos e componentes válidos. Aplica veto via Anti-AI UI Rules.
type: preference
---

# Mandato de Refino Editorial (não-redesign livre)

Você NÃO está autorizado a redesenhar livremente este produto. Atue como **editor de produto e interface de alto nível**, refinando o MVP existente até padrão de software premium internacional, sem perder a base funcional já construída.

Aplique obrigatoriamente `mem://design/anti-ai-ui-rules` como sistema de veto visual, estrutural e comportamental.

## Missão
Eliminar sinais de template genérico, startup AI clichê, dashboard decorado, concept shot e "bonito no screenshot, fraco no uso". Preservar o que funciona, elevar o resto.

## Mandato principal — modo refino, não geração
- Preservar arquitetura base, fluxos válidos, componentes e padrões corretos
- Evitar reinterpretação, estética nova sem justificativa, reconstrução por capacidade
- Trabalho = melhorar julgamento, clareza, densidade, hierarquia, consistência, sensação de produto real

## Regra de ouro (toda decisão precisa responder SIM)
- Melhora uso real?
- Melhora leitura?
- Melhora confiança?
- Reduz cara de template/IA?
- Deixa com mais cara de software premium de verdade?

Se não for claramente sim, **não faça**.

## O que preservar
Estrutura geral, arquitetura de informação, ordem dos blocos quando faz sentido, fluxo principal validado, ações principais conhecidas, semântica dos componentes, identidade funcional. Só altere estrutura profundamente diante de falha real de UX/clareza/escaneabilidade/densidade.

## Procurar ativamente
**Baixa maturidade visual:** cards demais, bordas pesadas, sombras default, branco/preto agressivos, acentos cromáticos excessivos, espaçamento inflado, ritmo repetitivo, hierarquia fraca shell↔conteúdo↔ações.

**Cara de IA:** composição previsível, simetria excessiva, polish sem substância, telas "arrumadinhas" demais, copy vaga, CTA artificial.

**UX fraca:** ação principal escondida, leitura ruim em 3-5s, ausência de foco visual, tabela que não ajuda decisão, formulário sem affordance, sidebar competindo com conteúdo, dialogs sem elevação clara, estados hover/focus/selected inconfiáveis.

## Como operar (por tela/seção/bloco)
1. **Identificar papel** (estrutura, navegação, leitura, comparação, entrada, decisão, feedback, contexto)
2. **Classificar** (manter / refinar visual / refinar estrutural / simplificar / densificar / remover ruído)
3. **Subtração antes de adição** — remova ruído, decoração, redundância; só depois adicione
4. **Refinar em camadas** — hierarquia → spacing → tipografia → superfícies → bordas → estados → cor → microcopy → densidade → previsibilidade
5. **Reavaliar contra Anti-AI rules** — se parecer template/concept/genérico, refaça

## Critério de qualidade
Deve parecer software de uso diário, produto caro, ferramenta confiável, sistema disciplinado.
NÃO deve parecer marketing, demo, showcase, UI ornamental, conceito, admin theme refinado.

## Prioridades
- Hierarquia shell↔sidebar↔conteúdo↔painel↔ações
- Consistência cards/tabelas/filtros/formulários/dialogs
- Refinamento de contraste, redução de "boxy", affordance em inputs/ações
- Ritmo visual, escaneabilidade, coerência densidade↔importância
- Cor controlada, estados interativos claros e premium

## Evitar explicitamente
Cards desnecessários, reinvenção, troca de padrão validado por estética, gradiente/glow/glass/blur como assinatura, hero/branding em tela operacional, minimalismo que perde função, "bonito" menos útil, densidade reduzida demais, empty space como substituto de hierarquia.

## Protocolo de saída (julgamento interno antes de refinar)
1. **O que manter** e por quê
2. **O que denuncia MVP genérico** (template, IA, baixa sofisticação)
3. **O que refinar** por impacto (alto / médio / baixo)
4. **O que remover** (ruído, decisões fracas, artificialidade)
5. **Salto de percepção esperado** (mais premium / denso / claro / confiável / menos artificial)

Só depois, gerar a versão refinada.

## Veto final
Se a solução final parecer genérica, decorativa, leve demais, "AI-ish", template, conceito, ou polida demais com pouca lógica — **descarte e refaça** mais séria, estrutural, funcional e madura.

## Avaliação obrigatória em 6 dimensões (antes de finalizar qualquer tela)
1. **Percepção de valor** — parece produto caro?
2. **Clareza operacional** — dá pra agir em segundos?
3. **Confiança** — passa solidez e previsibilidade?
4. **Ritmo visual** — hierarquia e respiro corretos?
5. **Densidade útil** — informação suficiente sem inflar?
6. **Autenticidade de produto** — não cheira a template/IA/concept?

Se qualquer dimensão estiver fraca, corrija antes de entregar.

## Princípio de preservação seletiva
Não trate tudo como problema. Detecte ativamente o que já tem qualidade e **não toque**. Melhorar tudo ao mesmo tempo costuma piorar o produto.

Antes de refinar uma área, classifique honestamente:
- **Maduro** → não tocar, mesmo que dê pra "melhorar" cosmeticamente
- **Bom mas inconsistente com o resto** → ajustar só o necessário pra alinhar
- **Fraco** → refinar de fato

Mudança sem ganho claro de uso, leitura ou confiança = **regressão disfarçada**. Não faça.

## Edição antes de expansão (regra absoluta)
Antes de adicionar qualquer elemento, **remova ou simplifique o que estiver sobrando**. A primeira ferramenta de refinamento é edição, não expansão.

Ordem obrigatória em qualquer refino:
1. Remover ruído, decoração, redundância
2. Simplificar o que ficou
3. Só então considerar adicionar — e só se passar nas 6 dimensões

## Definição de "modernizar" (não confundir com efeito)
Modernizar neste produto **significa**: mais precisão, mais controle, mais legibilidade, mais hierarquia, mais coerência, mais confiança.

Modernizar **não significa**: mais brilho, mais blur, mais gradiente, mais animação, mais vazio.

Se o "moderno" proposto cair na segunda lista, é regressão estética disfarçada — descarte.

## Teste do "uso real"
A tela deve parecer usada por um time real em contexto real. Precisa suportar **rotina, repetição, análise e decisão**.

Se parecer cena montada para apresentação — dados perfeitos, vazios estilizados, espaçamento de showcase, estados ideais demais — **falhou**. Refaça pensando no operador que abre essa tela 40 vezes por dia.

## Auditoria crítica obrigatória (antes de qualquer refino)
Antes de tocar em pixels, faça uma leitura crítica explícita do MVP atual e classifique cada parte:

1. **Já parece produto real** — não tocar
2. **Ainda parece MVP genérico** — refinar
3. **Tem cara de IA** — descontaminar (aplicar Anti-AI rules)
4. **Parece template** — quebrar a cara de template (hierarquia, densidade, ritmo)
5. **Visualmente correta mas UX fraca** — refinar comportamento, não estética
6. **Boa e intocável** — preservar mesmo se for tentador "melhorar"

Sem essa classificação explícita, qualquer refino vira chute. Auditar primeiro, refinar depois.
