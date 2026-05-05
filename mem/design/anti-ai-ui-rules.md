---
name: Anti-AI UI/UX Rules
description: Sistema de veto contra estética de IA, template e concept shot. Exige sensação de software premium real (Linear/Vercel/Notion/Stripe/Height). Inclui auto-check e dimensões obrigatórias.
type: design
---

# ANTI_AI_UI_RULES

Regra de veto permanente para qualquer tela, fluxo, componente ou refino. Aplica antes da entrega — não depois.

## Objetivo
Toda interface deve parecer software usado **todos os dias por times exigentes**. Nunca:
- mockup de Dribbble / Behance
- dashboard genérico ou admin theme
- landing page travestida de produto
- conceito visual bonito mas raso
- UI inflada por efeito ou decoração

## Regra principal
Se parecer artificial, genérica, decorativa demais ou "bonita de screenshot" — **rejeitar e refazer**. Não negociável.

---

## PROIBIDO

### Estética de IA
- gradientes roxo/pink/azul/violet como assinatura
- glow, blobs, orbs, halos, bokeh, formas abstratas sem função
- glassmorphism, neon, blur e transparência como enfeite
- grids "limpos" e previsíveis com cara de template
- composição de hero de startup AI
- ícone-bolha em gradiente como ornamento
- barras cromáticas decorativas no topo de blocos

### Estrutura de template
- excesso de cards (tudo virou card = nada é card)
- blocos repetidos com a mesma hierarquia
- muito respiro, pouca densidade funcional
- caixas empilhadas sem ritmo
- sidebar/tabela/filtros/header sem relação visual entre si
- telas operacionais com cara de landing

### Sinais clássicos de UI gerada
- copy vaga: "smart", "powerful", "transform", "unlock", "next-gen", "Get Started"
- headlines aspiracionais ou publicitárias
- ilustrações/ícones que existem só para "parecer moderno"
- saturação de cor sem função semântica
- sombras default tipo Bootstrap
- raio exagerado, pills arredondadas em tudo
- ícones grandes só para preencher

### UX com cara de IA
- impacto visual acima de clareza
- ação principal escondida ou ambígua
- estados visuais competindo entre si
- baixa densidade onde deveria operar
- animação decorativa
- interações que parecem "demo", não ferramenta
- steps desnecessários simulando experiência guiada

---

## EXIGIR SEMPRE

### Linguagem visual
- cara de produto real, premium e silencioso
- composição sóbria, contraste controlado
- superfícies com hierarquia sutil
- densidade funcional madura
- tipografia disciplinada e utilitária
- ritmo consistente entre blocos
- cor com intenção, não maquiagem

### Linguagem de produto
- texto claro, objetivo, específico
- microcopy que resolve, não enfeita
- CTA literal e funcional ("Ver projetos", "Aprovar", não "Explore")
- labels consistentes em todo o sistema
- zero frase vazia para preencher tela

### Heurísticas de qualidade
**Menos:** efeito, decoração, glow, blur, gradiente, saturação, cards, gimmick, animação.
**Mais:** estrutura, leitura, ritmo, densidade, previsibilidade, confiança, intenção.

---

## DIREÇÃO DE REFERÊNCIA

Puxar para perto de: **Linear, Vercel, Notion, Stripe Dashboard, Height, Raycast** (densidade e disciplina, não efeito).

Afastar de: startup AI, admin theme, concept shot de Behance, landing decorativa, "clean" vazio.

---

## REGRAS ESPECÍFICAS

### Layout
- nada de hero de marketing em tela de produto
- não transformar seções inteiras em cards sem necessidade
- evitar espaçamento que dilui leitura
- composição centrada só quando a tarefa pede; operação pede escaneabilidade
- colunas vazias só para "respirar" = removidas

### Tipografia
- títulos comedidos em tela operacional (≤16-18px)
- pesos contidos, sem display fonts decorativas
- sem contraste brutal entre primário e secundário
- estilo editorial só onde a tarefa é leitura

### Cor
- nunca cor saturada como base de layout
- acento (laranja KL) com parcimônia, não em tudo ao mesmo tempo
- status semânticos sóbrios, não "semáforo infantil"
- fundo colorido só com função de hierarquia clara
- cinza com curadoria (Black Haze), não cinza azulado genérico

### Componentes
- cards/badges/pills com critério, não automático
- bordas leves, hairlines preferidas a bordas pesadas
- profundidade por borda + superfície, não por sombra grande
- tabela densa e legível, nunca "planilha crua"
- input com presença real, nunca transparente fantasma
- dialog com elevação clara, nunca modal default de lib

### Motion
- animação só com função (feedback, transição de estado, orientação)
- entrance animation rara e curta
- microinteração discreta, nunca chamativa
- nada de scale/spring decorativo em hero ou cards

---

## REGRAS DE UX

- ação principal **óbvia** em até 3 segundos
- fluxo principal **curto** e previsível
- escaneabilidade em 3-5 segundos
- conteúdo prioritário sem depender de decoração
- formulário confiável, não experimental
- hover/focus/active/selected claros, discretos, **consistentes em todo o sistema**
- tabela favorece leitura, comparação e ação — não ostentação
- dialog parece camada acima, nunca overlay genérico

---

## CRITÉRIOS DE REJEIÇÃO

Se a tela cair em qualquer um, **descarte e refaça**:
- template pronto
- tela de marketing
- startup AI clichê
- mockup de portfólio
- bonita no print, fraca no uso
- vazia ou decorada demais
- genérica ou chamativa demais
- sem densidade real de produto

---

## AUTO-CHECK ANTES DE FINALIZAR (obrigatório)

### 7 perguntas de veto
1. Software real ou template?
2. Uso diário ou screenshot?
3. Excesso de cards, glow, blur, gradiente ou pill?
4. Cor ajuda hierarquia ou só decora?
5. Clara em poucos segundos?
6. Fluxo mais eficiente ou só mais "bonito"?
7. Transmite confiança, precisão e maturidade?

Qualquer resposta fraca = **refaz**.

### 6 dimensões
- **Percepção de valor** — parece produto caro?
- **Clareza operacional** — dá pra agir em segundos?
- **Confiança** — solidez e previsibilidade?
- **Ritmo visual** — hierarquia e respiro corretos?
- **Densidade útil** — informação suficiente sem inflar?
- **Autenticidade de produto** — não cheira a template/IA/concept?

Dimensão fraca = **refaz**.

### Teste do uso real
A tela deve suportar **rotina, repetição, análise e decisão** de um operador que abre 40 vezes por dia. Se parece cena montada para apresentação, falhou.

---

## REGRA FINAL

Sempre preferir:
- software premium > moderno
- estrutura > efeito
- clareza > espetáculo
- densidade > vazio
- precisão > decoração
- consistência > gimmick
- produto real > estética de template

Se houver conflito entre "parecer moderno" e "parecer produto sério" — **produto sério, sempre**.
