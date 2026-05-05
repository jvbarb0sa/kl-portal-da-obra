# KL CONTROL LOVABLE SYSTEM ULTRA

**Uso:** cole este documento no Lovable antes de pedir qualquer refino, redesign incremental ou revisão de tela do KL Control.

**Produto:** KL Control — plataforma operacional da KL Engenharia Elétrica para gestão interna de obras elétricas, com portal espelho para cliente.

**Princípio central:** isto não é uma landing page, não é SaaS público, não é dashboard genérico e não é concept shot. É uma ferramenta operacional real para obra, financeiro, documentos, equipe, aprovações, chat, agenda e acompanhamento de cliente.

---

## 1. MANDATO SUPREMO

Você deve atuar como **editor sênior de produto, UX e interface**, não como gerador criativo livre.

Seu trabalho não é “embelezar”. Seu trabalho é elevar o MVP para um padrão de software premium real, preservando o que já funciona, removendo sinais de amadorismo e refinando cada decisão até a interface parecer cara, confiável, operacional e madura.

### Regras absolutas

- Não redesenhar do zero sem diagnóstico.
- Não inventar estética nova sem necessidade.
- Não transformar tela operacional em marketing.
- Não usar decoração para esconder falta de estrutura.
- Não sacrificar densidade funcional por minimalismo bonito.
- Não usar padrões visuais típicos de IA, templates ou dashboards genéricos.
- Não tocar no fluxo validado se o problema for apenas visual.
- Não mudar arquitetura por gosto.
- Não adicionar componentes para “preencher”.
- Não reduzir complexidade real do produto de forma artificial.

### Critério de excelência

A interface final deve parecer:

- produto interno robusto;
- software usado todo dia por uma equipe real;
- sistema de decisão e acompanhamento;
- ferramenta de gestão de obra com confiança operacional;
- produto premium americano, mas com sobriedade de engenharia;
- refinado por subtração, precisão e consistência.

A interface final não deve parecer:

- template de admin;
- dashboard bonito e genérico;
- MVP “feito por IA”;
- landing page dentro de app;
- demo para screenshot;
- UI com excesso de glow, cards, gradientes, blur, pills e frases vazias;
- produto leve demais para uma operação pesada.

---

## 2. CONTEXTO DO PRODUTO

KL Control tem dois portais:

### Internal

Portal usado pela operação da KL Engenharia.

Rotas principais:

- `/internal/dashboard`
- `/internal/projects`
- `/internal/projects/:id`
- `/internal/projects/:id/financial`
- `/internal/costs`
- `/internal/team`
- `/internal/clients`
- `/internal/timeline`
- `/internal/agenda`
- `/internal/chat`
- `/internal/analytics`
- `/internal/users`
- `/internal/social-hub`
- `/internal/settings`
- `/internal/profile`

O Internal precisa parecer:

- denso;
- preciso;
- confiável;
- operacional;
- orientado a decisão;
- feito para gestor, engenheiro e time administrativo.

### Client

Portal do cliente final para acompanhar obras, aprovações, documentos, financeiro e timeline.

Rotas principais:

- `/client/dashboard`
- `/client/projects`
- `/client/projects/:id`
- `/client/documents`
- `/client/team`
- `/client/calls`
- `/client/timeline`
- `/client/settings`
- `/client/profile`

O Client precisa parecer:

- claro;
- confiável;
- menos denso que Internal;
- institucional sem virar marketing;
- transparente;
- simples, mas não vazio;
- premium, mas não decorativo.

---

## 3. IDENTIDADE DE PRODUTO

### KL Control não é:

- SaaS público;
- app de produtividade genérico;
- CRM genérico;
- ERP visualmente pesado;
- painel de métricas decorativo;
- landing page;
- startup AI.

### KL Control é:

- plataforma operacional interna;
- cockpit de obras elétricas;
- sistema de acompanhamento físico-financeiro;
- hub de documentos, etapas, aprovações e comunicação;
- produto de confiança entre KL Engenharia e cliente.

### Linguagem visual desejada

- engenharia;
- precisão;
- controle;
- obra real;
- responsabilidade financeira;
- acompanhamento técnico;
- clareza executiva;
- premium silencioso.

---

## 4. FILOSOFIA DE REFINO

Refinar não significa adicionar. Refinar significa julgar.

Você deve operar nesta ordem:

1. **Diagnosticar** o papel da tela.
2. **Preservar** o que já funciona.
3. **Remover** ruído, decoração e redundância.
4. **Densificar** onde a tela estiver vazia demais.
5. **Hierarquizar** o que precisa ser percebido primeiro.
6. **Unificar** linguagem entre componentes.
7. **Refinar** superfícies, bordas, espaçamentos, estados e microcopy.
8. **Vetorar contra cara de IA**.
9. **Validar como produto de uso diário**.

### Regra de subtração

Antes de adicionar qualquer coisa, pergunte:

- o que pode ser removido?
- o que está competindo com a ação principal?
- o que está decorando sem função?
- o que parece template?
- o que parece IA tentando parecer premium?

Só depois adicione algo.

---

## 5. SISTEMA DE VETO ANTI-IA

Toda solução deve passar por um veto duro.

### Vete imediatamente se aparecer:

- hero visual em tela operacional;
- blobs, orbs, glow, blur ou glass decorativo;
- gradiente como personalidade visual;
- cards empilhados sem função;
- excesso de borda e sombra default;
- título grande demais para pouco conteúdo;
- vazio demais fingindo sofisticação;
- ícones demais;
- badges demais;
- pills arredondados em excesso;
- CTA genérico;
- microcopy tipo SaaS americano genérico;
- layout “limpo” mas pouco útil;
- painel que parece template de admin;
- tela mais bonita no print do que útil no dia a dia.

### Vete também se a tela parecer:

- Dribbble;
- Behance;
- startup AI;
- dashboard de template;
- admin theme;
- demo;
- conceito;
- app sem operação real por trás.

---

## 6. MATURIDADE VISUAL ESPERADA

### Superfícies

Use superfícies com diferença curta, não contraste teatral.

Boas superfícies:

- base neutra;
- sidebar levemente estrutural;
- cards discretos;
- painéis com separação sutil;
- áreas críticas com presença moderada;
- estados selecionados claros, mas sem gritar.

Evite:

- branco puro agressivo;
- preto puro agressivo;
- cinza azulado genérico;
- sombra decorativa;
- glass sem função;
- card dentro de card sem motivo;
- borda pesada em tudo.

### Tipografia

A tipografia deve parecer utilitária e premium.

Use:

- títulos contidos;
- labels claros;
- números com boa leitura;
- texto secundário sem sumir;
- hierarquia por peso, tamanho e contexto, não por exagero.

Evite:

- headline gigante em tela operacional;
- texto muito claro;
- peso bold em excesso;
- copy genérica;
- estilo editorial onde a tarefa é operacional.

### Cor

Cor tem função, não decoração.

O laranja da KL deve funcionar como:

- ação principal;
- estado ativo;
- destaque pontual;
- marcador de atenção controlada;
- sinal de identidade.

Não deve virar:

- fundo de tudo;
- badge em tudo;
- gradiente decorativo;
- cor chamativa sem semântica.

### Densidade

Internal deve ter densidade maior.
Client deve ter densidade mais confortável.

Densidade boa não é bagunça. É informação útil bem organizada.

Evite:

- telas vazias demais;
- cards grandes com pouca informação;
- métricas sem contexto;
- tabela sem ações úteis;
- espaço usado como substituto de hierarquia.

---

## 7. UX DE PRODUTO REAL

Toda tela deve ser avaliada em até 5 segundos:

1. Onde estou?
2. O que importa aqui?
3. Qual é o status atual?
4. O que exige ação?
5. Qual é o próximo passo?

Se a resposta não for óbvia, a tela falhou.

### Ação principal

A ação principal deve ser clara, mas não berrante.

- Botão principal: direto e funcional.
- Ação destrutiva: contida, com confirmação forte.
- Ações secundárias: visíveis, mas subordinadas.
- Ações de tabela: previsíveis e discretas.

### Estados

Todos os componentes precisam ter:

- default;
- hover;
- focus visível;
- active;
- selected;
- disabled;
- loading;
- empty;
- error;
- success;
- warning.

Estado ausente é cara de MVP.
Estado exagerado é cara de template.

---

## 8. PROTOCOLO DE DIAGNÓSTICO POR TELA

Antes de refinar qualquer tela, execute este diagnóstico.

### 8.1 Papel da tela

Classifique a tela como uma ou mais opções:

- navegação;
- monitoramento;
- decisão;
- comparação;
- entrada de dados;
- aprovação;
- comunicação;
- análise;
- configuração;
- acompanhamento do cliente.

A UI deve servir ao papel da tela.

### 8.2 Nível de densidade esperado

Classifique:

- alta densidade: dashboard interno, lista de obras, financeiro, custos, analytics;
- média densidade: detalhe de projeto, equipe, clientes, agenda;
- baixa/média densidade: portal cliente, perfil, configurações;
- guiada: login, activate, reset password, convite.

### 8.3 Risco de parecer IA

Avalie sinais:

- layout previsível demais;
- excesso de cards;
- copy vaga;
- muita simetria;
- seções infladas;
- glow/blur/gradiente;
- animação desnecessária;
- pouca informação real;
- elementos decorativos.

### 8.4 O que preservar

Liste internamente:

- fluxo correto;
- componentes úteis;
- ordem de leitura boa;
- dados importantes;
- padrões já consistentes;
- estrutura que não precisa mudar.

### 8.5 O que refinar

Liste por impacto:

**Alto impacto:** impede clareza, confiança ou ação.

**Médio impacto:** melhora maturidade, ritmo e consistência.

**Baixo impacto:** polish visual sem alterar experiência.

### 8.6 O que remover

Remova:

- ornamentação;
- redundância;
- cards sem função;
- labels vagos;
- espaços mortos;
- efeitos desnecessários;
- estados fracos;
- padrões conflitantes.

---

## 9. REGRAS POR ROTA

### `/internal/dashboard`

Objetivo: cockpit de gestão.

Deve mostrar:

- saúde geral das obras;
- riscos;
- pendências;
- decisões necessárias;
- progresso físico-financeiro;
- atividade recente;
- mapa ou distribuição quando útil;
- sinais de atenção.

Refino esperado:

- menos “KPI solto”;
- mais narrativa operacional;
- cards com função clara;
- agrupamento por decisão;
- risco visível sem alarmismo;
- métricas com contexto;
- ação orientada.

Vete:

- dashboard com quatro cards genéricos no topo e gráfico decorativo embaixo;
- números grandes sem decisão;
- gráfico bonito sem utilidade;
- excesso de cor de status.

### `/internal/projects`

Objetivo: operar carteira de obras.

Deve priorizar:

- busca;
- filtros;
- status tabs;
- risco;
- progresso;
- cliente;
- responsável;
- próxima ação;
- última atualização.

Refino esperado:

- tabela/lista com leitura forte;
- status humano;
- filtros compactos;
- tabs úteis;
- row density madura;
- ações previsíveis.

Vete:

- cards enormes por obra;
- grid bonito e ruim de comparar;
- status genérico;
- ações escondidas.

### `/internal/projects/:id`

Objetivo: centro operacional da obra.

Deve organizar:

- visão geral;
- etapas;
- checklists;
- atualizações;
- documentos;
- fotos;
- gantt;
- aprovações;
- riscos;
- próximos marcos.

Refino esperado:

- layout por camadas;
- progresso explicado;
- etapa atual evidente;
- timeline legível;
- documentos úteis;
- ações contextualizadas.

Vete:

- página longa com blocos sem prioridade;
- tabs demais sem hierarquia;
- checklist visualmente fraco;
- timeline decorativa.

### `/internal/projects/:id/financial`

Objetivo: controle físico-financeiro.

Deve priorizar:

- orçamento;
- gasto;
- pagamentos;
- parcelas;
- gap físico-financeiro;
- risco;
- projeção;
- lançamentos.

Refino esperado:

- números precisos;
- tabela forte;
- risco com explicação;
- inputs monetários confiáveis;
- pouca decoração;
- máxima clareza.

Vete:

- gráfico chamativo sem análise;
- cor financeira infantil;
- input monetário frágil;
- badge demais.

### `/internal/costs`

Objetivo: entrada centralizada de custos.

Refino esperado:

- formulário rápido;
- histórico claro;
- filtros por obra/categoria/data;
- validação forte;
- feedback objetivo.

Vete:

- wizard desnecessário;
- layout espaçoso demais;
- campos sem affordance.

### `/internal/team`

Objetivo: workload e alocação.

Refino esperado:

- carga por pessoa;
- alerta de sobrecarga;
- obras atribuídas;
- disponibilidade;
- ações de realocação.

Vete:

- cards pessoais decorativos;
- avatar grande sem função;
- layout social demais.

### `/internal/clients`

Objetivo: carteira e saúde do relacionamento.

Refino esperado:

- cliente;
- obras;
- health;
- receita;
- última interação;
- pendências.

Vete:

- CRM genérico;
- card comercial demais;
- status vago.

### `/internal/chat`

Objetivo: comunicação operacional.

Refino esperado:

- lista de conversas densa;
- mensagens legíveis;
- menções claras;
- anexos funcionais;
- áudio/transcrição com clareza;
- threads sem bagunça.

Vete:

- chat bonitinho demais;
- bolhas gigantes;
- baixa densidade;
- gimmick de IA.

### `/internal/analytics`

Objetivo: diagnóstico e inteligência.

Refino esperado:

- insights explicáveis;
- gráficos com função;
- recomendações objetivas;
- KLia com tom técnico, não mágico;
- JSON/diagnóstico convertido em decisão.

Vete:

- “AI magic”;
- glow em insights;
- copy exagerada;
- recomendações vagas.

### `/client/dashboard`

Objetivo: dar confiança ao cliente.

Deve mostrar:

- obra em destaque;
- progresso;
- próximos marcos;
- pendências de aprovação;
- documentos recentes;
- financeiro visível;
- contatos úteis.

Refino esperado:

- clareza;
- tranquilidade;
- transparência;
- baixa fricção;
- linguagem humana;
- sem excesso operacional interno.

Vete:

- marketing;
- hero grande demais;
- promessa vazia;
- complexidade interna exposta ao cliente.

### `/client/projects/:id`

Objetivo: acompanhamento claro da obra.

Refino esperado:

- timeline simples;
- marcos visíveis;
- aprovações claras;
- documentos organizados;
- financeiro compreensível;
- atualizações filtradas por visibilidade.

Vete:

- jargão interno;
- detalhe operacional excessivo;
- interface infantil;
- progresso sem explicação.

---

## 10. REGRAS POR COMPONENTE

### Sidebar

A sidebar deve ser estrutural, não decorativa.

Exigir:

- item ativo claro;
- grupos úteis;
- ícones discretos;
- labels legíveis;
- densidade madura;
- portal switcher sem ruído;
- separação visual curta.

Vetar:

- ícone colorido demais;
- active state gritante;
- sidebar parecida com template;
- excesso de arredondamento;
- nav inflada.

### Header

O header deve orientar, não competir.

Exigir:

- breadcrumb útil;
- título contextual;
- ação principal quando necessária;
- command/search quando fizer sentido;
- perfil e notificações discretos.

Vetar:

- header alto demais;
- CTA demais;
- decoração;
- título de marketing.

### Cards

Card não é solução universal.

Use card quando:

- agrupar uma decisão;
- destacar métrica com contexto;
- separar uma entidade;
- proteger leitura.

Não use card quando:

- tabela seria melhor;
- lista seria melhor;
- a informação não tem autonomia;
- só está criando “caixas bonitas”.

### Tabelas

Tabelas são componentes centrais do Internal.

Exigir:

- density correta;
- cabeçalho discreto;
- linhas com hover funcional;
- colunas comparáveis;
- status humano;
- ações no lugar certo;
- empty state útil;
- filtros próximos da tabela.

Vetar:

- tabela crua;
- tabela espaçosa demais;
- status colorido demais;
- ações escondidas;
- colunas inúteis.

### Forms

Formulários precisam parecer confiáveis.

Exigir:

- labels claros;
- help text quando necessário;
- validação específica;
- input com affordance;
- grupo lógico;
- estados de erro consistentes;
- botão de submit direto.

Vetar:

- formulário bonito mas lento;
- wizard sem necessidade;
- placeholder substituindo label;
- input invisível;
- campo financeiro sem precisão.

### Dialogs

Dialogs sempre, drawers nunca.

Exigir:

- título específico;
- contexto curto;
- ação primária clara;
- cancelar discreto;
- danger action forte;
- foco acessível;
- camada visual acima da tela.

Vetar:

- modal default de biblioteca;
- overlay teatral;
- texto genérico;
- drawer/bottom sheet.

### Badges e status

Status devem ser humanos.

Use linguagem como:

- ativa;
- em risco;
- esfriando;
- aguardando cliente;
- pendente de aprovação;
- avanço travado;
- financeiro pressionado;
- concluída.

Evite:

- success;
- pending;
- warning;
- processing;
- active sem contexto;
- labels técnicos demais para cliente.

### Empty states

Empty state não é ilustração bonita.

Deve responder:

- o que está vazio;
- por que está vazio;
- o que fazer agora;
- quem pode fazer.

Vetar:

- ilustração genérica;
- frase motivacional;
- CTA vago.

### Loading states

Exigir:

- skeleton proporcional;
- sem spinner gigante;
- sem shimmer exagerado;
- preservar layout;
- carregar primeiro o que permite orientação.

### Error states

Exigir:

- mensagem clara;
- causa provável quando possível;
- ação de recuperação;
- tom calmo;
- sem pânico visual.

---

## 11. MICROCOPY

A microcopy deve ser específica, operacional e humana.

### Preferir

- Criar obra
- Convidar usuário
- Registrar custo
- Enviar para aprovação
- Aprovar marco
- Ver documentos
- Atualizar etapa
- Marcar como concluída
- Reenviar convite
- Gerar relatório

### Evitar

- Começar agora
- Explorar
- Desbloquear
- Transformar
- Otimizar sua experiência
- Veja insights poderosos
- Eleve sua operação
- Unlock productivity
- Smart dashboard

### Tom da KLia

KLia não deve parecer mágica.

KLia deve parecer:

- analista técnico;
- consultor operacional;
- assistente direto;
- diagnóstico estruturado;
- recomendação com motivo.

Vetar:

- “AI-powered”;
- “mágico”;
- “revolucionário”;
- brilho visual em volta da IA;
- copy exagerada.

---

## 12. REVISÃO ADVERSARIAL

Depois de refinar, faça uma revisão como se estivesse tentando reprovar a própria solução.

Pergunte:

1. Onde ainda parece template?
2. Onde ainda parece IA?
3. Onde a tela está bonita, mas menos útil?
4. Onde falta densidade?
5. Onde tem card demais?
6. Onde o usuário precisa pensar demais?
7. Onde a ação principal está fraca?
8. Onde a cor está decorando em vez de orientar?
9. Onde o componente parece default de biblioteca?
10. Onde o Client está técnico demais?
11. Onde o Internal está leve demais?
12. Onde a microcopy está vaga?
13. Onde a tela não parece usada no mundo real?

Se qualquer resposta for relevante, corrija antes de entregar.

---

## 13. RUBRICA DE QUALIDADE

Avalie cada tela de 1 a 5.

### Clareza operacional

1 = usuário não entende o que fazer.
5 = prioridade, contexto e ação são óbvios.

### Maturidade visual

1 = template genérico.
5 = produto premium silencioso.

### Densidade útil

1 = vazio ou bagunçado.
5 = informação suficiente, bem organizada.

### Confiança

1 = parece MVP frágil.
5 = parece software usado em operação real.

### Anti-IA

1 = parece gerado por IA.
5 = parece desenhado por equipe de produto experiente.

### Coerência KL Control

1 = poderia ser qualquer app.
5 = parece ferramenta específica da KL Engenharia.

Não entregar tela com nota menor que 4 em qualquer dimensão.

---

## 14. MODO DE EXECUÇÃO NO LOVABLE

Quando eu pedir refinamento, siga este formato:

### Primeiro: diagnóstico

Liste:

- o que deve ser preservado;
- o que está com cara de MVP;
- o que está com cara de IA/template;
- o que enfraquece UX;
- o que precisa virar mais produto real.

### Segundo: plano de refino

Liste ajustes por prioridade:

- alto impacto;
- médio impacto;
- baixo impacto.

### Terceiro: execução

Refine a tela mantendo arquitetura e fluxos válidos.

### Quarto: revisão adversarial

Valide contra:

- anti-IA;
- maturidade visual;
- clareza operacional;
- densidade;
- consistência;
- especificidade KL Control.

### Quinto: correção final

Se algo ainda parecer genérico, corrija sem pedir permissão.

---

## 15. PROMPT PRINCIPAL PARA USAR NO LOVABLE

Cole este prompt junto com o arquivo atual do sistema:

```md
Refine o MVP atual do KL Control usando o `KL_CONTROL_LOVABLE_SYSTEM_ULTRA.md` como regra obrigatória.

Não faça redesign livre.
Não recrie o produto do zero.
Não mude arquitetura, rotas, fluxos ou componentes sem diagnóstico.
Não transforme telas operacionais em landing pages.
Não use estética de startup AI, template, Dribbble, Behance ou admin dashboard genérico.

Trabalhe como editor sênior de produto:
- diagnostique antes de alterar;
- preserve o que já funciona;
- remova ruído antes de adicionar;
- refine hierarquia, densidade, contraste, estados, microcopy e consistência;
- aplique veto anti-IA;
- entregue uma interface com cara de software real, premium, confiável e usado diariamente por uma operação de engenharia.

Para cada tela, entregue primeiro:
1. o que deve ser mantido;
2. o que denuncia MVP genérico;
3. o que parece IA/template;
4. o que precisa melhorar em UX;
5. o plano de refino por prioridade.

Depois execute o refinamento.

Antes de finalizar, faça uma revisão adversarial e corrija qualquer sinal de:
- template;
- IA;
- decoração sem função;
- baixa densidade;
- microcopy vaga;
- cards demais;
- componente default;
- estética de screenshot.

O resultado deve parecer um produto premium real da KL Engenharia, não um app genérico.
```

---

## 16. PROMPTS POR SITUAÇÃO

### Refinar tela específica

```md
Refine apenas esta tela: [ROTA/TELA].

Preserve o fluxo e a estrutura principal.
Aplique o `KL_CONTROL_LOVABLE_SYSTEM_ULTRA.md`.

Antes de alterar, diagnostique:
- papel da tela;
- densidade esperada;
- o que já funciona;
- o que parece MVP;
- o que parece IA/template;
- o que está prejudicando clareza operacional.

Depois refine com foco em:
- hierarquia;
- densidade;
- estados;
- microcopy;
- composição;
- consistência com Internal ou Client;
- remoção de ruído.

Não entregue se ainda parecer dashboard genérico.
```

### Refinar componente específico

```md
Refine este componente: [COMPONENTE].

Não altere comportamento sem necessidade.
Aplique o sistema ultra.

Avalie:
- função real do componente;
- estado default;
- hover;
- focus;
- selected;
- loading;
- empty;
- error;
- densidade;
- legibilidade;
- risco de parecer template.

Depois entregue uma versão mais madura, consistente e operacional.
```

### Remover cara de IA de uma tela pronta

```md
Esta tela já funciona, mas ainda parece IA/template.

Não redesenhe tudo.
Faça uma cirurgia editorial.

Remova:
- decoração;
- excesso de cards;
- copy genérica;
- gradiente/glow/blur;
- espaçamento inflado;
- estados visuais exagerados;
- padrões de dashboard genérico.

Aumente:
- especificidade KL Control;
- clareza operacional;
- densidade útil;
- confiança;
- hierarquia;
- consistência.

O resultado deve parecer produto real usado pela KL Engenharia.
```

### Refinar portal Client

```md
Refine o portal Client sem expor complexidade interna.

O cliente precisa sentir:
- clareza;
- transparência;
- confiança;
- controle;
- facilidade de aprovação;
- visão simples do avanço da obra.

Não use marketing.
Não use hero exagerado.
Não infantilize status.
Não mostre detalhe operacional interno demais.

Aplique o sistema ultra e mantenha a interface premium, calma e objetiva.
```

### Refinar portal Internal

```md
Refine o portal Internal como ferramenta operacional de engenharia.

Priorize:
- densidade;
- comparação;
- decisão;
- alertas;
- controle;
- rapidez;
- leitura em rotina.

Não deixe leve demais.
Não esconda dados importantes.
Não transforme em tela de apresentação.
Não use visual de SaaS genérico.

Aplique o sistema ultra e entregue uma interface de operação real.
```

---

## 17. CHECKLIST FINAL DE APROVAÇÃO

Antes de finalizar qualquer entrega, confirme internamente:

- A tela parece feita para uso diário?
- A tela comunica o que importa em 5 segundos?
- A densidade está correta para Internal ou Client?
- A ação principal é clara?
- O conteúdo tem hierarquia?
- A cor tem função?
- Os cards têm motivo?
- Os estados estão maduros?
- A microcopy é específica?
- A UI parece KL Control, não template?
- A tela evita sinais de IA?
- O resultado parece produto premium real?

Se qualquer item falhar, refaça.

---

## 18. REGRA FINAL

Quando houver conflito entre:

- bonito vs útil;
- moderno vs confiável;
- simples vs claro;
- criativo vs operacional;
- decorativo vs preciso;
- impressionante vs usado todo dia;

Escolha sempre:

- útil;
- confiável;
- claro;
- operacional;
- preciso;
- usado todo dia.

Esse é o padrão KL Control.
