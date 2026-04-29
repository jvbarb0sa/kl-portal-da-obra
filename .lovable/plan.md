## Plano: Social HUB no painel interno

Vou criar uma área nova chamada **Social HUB** dentro do painel interno, funcionando como um “sistema dentro do sistema” para gestão dos criativos da KL nas redes sociais.

### Objetivo

O Social HUB será um centro de controle para João e Lucas acompanharem:

- Criativos postados
- Criativos prontos
- Criativos aprovados
- Criativos aguardando aprovação
- Distribuição por canal: Instagram e LinkedIn
- Próximas publicações
- Pendências de aprovação
- Visão geral do pipeline criativo

A interface será mais “premium/operacional”, com dashboard, cards de status, pipeline visual e área de gestão dos criativos.

---

## Estrutura da nova área

### 1. Nova rota interna

Adicionar uma nova página:

```text
/internal/social-hub
```

Ela aparecerá no menu lateral interno com um item próprio:

```text
Social HUB
```

Sugestão de ícone: `Megaphone`, `Share2` ou `Instagram`, mantendo o padrão obrigatório do projeto: apenas `lucide-react`.

---

### 2. Controle de acesso

Como você quer que **somente Lucas e João** tenham acesso, vou implementar uma camada visual e de rota para restringir a tela.

O controle inicial será baseado nos dados do usuário logado, usando o perfil/autenticação já existente:

- Permitir acesso somente se o e-mail ou nome do perfil corresponder a João ou Lucas.
- Se outro usuário interno tentar acessar a rota, mostrar uma tela de bloqueio com mensagem clara:

```text
Acesso restrito
O Social HUB é uma área reservada para gestão estratégica de marketing.
```

Também posso esconder o item do menu para quem não for João ou Lucas.

Observação importante: para uma restrição 100% forte no backend, o ideal é criar uma permissão específica no banco, mas como roles não devem ser armazenadas em `profiles`, isso exigiria uma tabela/estrutura de permissão separada. Para a primeira versão do HUB, vou manter simples e seguro no front-end para navegação. Se depois quiser blindagem completa por banco, adiciono uma permissão dedicada.

---

## Funcionalidades da primeira versão

### 3. Dashboard executivo do Social HUB

No topo da página, criar um hero com identidade própria:

```text
Social HUB
Central de criativos, publicações e aprovações da KL Engenharia.
```

Com botões rápidos:

- Novo criativo
- Abrir Instagram
- Abrir LinkedIn

Os links externos serão direcionados para os canais da empresa. Caso os URLs ainda não estejam configurados no projeto, deixarei placeholders fáceis de trocar ou campos centralizados no código.

---

### 4. KPIs principais

Criar cards de indicadores com alto contraste:

- **Postados**
- **Prontos**
- **Aprovados**
- **Aguardando aprovação**

Cada card terá:

- Número grande
- Microdescrição
- Ícone contextual
- Cor/tom por status
- Pequeno indicador de tendência/urgência

Exemplo:

```text
Postados: 24
Prontos: 8
Aprovados: 12
Aguardando aprovação: 5
```

Na primeira implementação, esses dados podem vir de uma lista mockada/local dentro da página. Se você quiser transformar isso em gestão real persistente, o próximo passo será banco de dados.

---

### 5. Pipeline visual dos criativos

Criar um quadro visual por status:

```text
Ideia / Briefing -> Em produção -> Aguardando aprovação -> Aprovado -> Pronto -> Postado
```

Cada criativo aparecerá como um card com:

- Título
- Canal: Instagram, LinkedIn ou ambos
- Formato: Reels, Carrossel, Post, Story, Artigo etc.
- Responsável
- Data prevista
- Status
- Prioridade
- Miniatura/preview visual, quando existir

Não vou usar drag-and-drop nesta primeira versão para evitar complexidade desnecessária; os cards serão organizados visualmente por coluna/status. Depois podemos evoluir para arrastar entre etapas.

---

### 6. Biblioteca de criativos

Adicionar uma seção/lista com todos os criativos, com filtros por:

- Canal: Instagram / LinkedIn / Ambos
- Status
- Responsável
- Tipo de peça
- Busca por título/campanha

Cada item terá visual mais rico que uma tabela seca:

- Thumbnail/preview
- Status badge
- Canal badge
- Data planejada/postada
- CTA para abrir detalhes

---

### 7. Modal/Dialog de detalhes do criativo

Ao clicar em um criativo, abrir um Dialog, não Drawer, seguindo a regra do projeto.

O Dialog mostrará:

- Preview maior
- Nome da campanha/criativo
- Canal
- Formato
- Responsável
- Copy/legenda sugerida
- Checklist de produção
- Aprovação pendente/aprovado
- Link do post, se já publicado
- Observações internas

Também incluirá ações visuais:

- Marcar como aprovado
- Marcar como pronto
- Marcar como postado

Na primeira versão, essas ações podem ser locais/visuais. Se quiser edição real persistente, entraremos com backend.

---

### 8. Calendário/agenda rápida de publicações

Criar uma seção “Próximas publicações” com os próximos criativos por data:

```text
Hoje
- Reels: Bastidores de obra

Esta semana
- Carrossel: Segurança elétrica
- LinkedIn: Case técnico
```

Isso ajuda João e Lucas a enxergarem o fluxo sem depender só do pipeline.

---

## Visual e experiência

### Direção visual

O Social HUB terá uma aparência diferenciada, mas ainda dentro do sistema KL:

- Alto contraste
- Cards com borda forte, sem sombras para profundidade
- Radius fixo de 6px
- Sem drawers/bottom-sheets; apenas dialogs
- Ícones exclusivamente de `lucide-react`
- Linguagem clara e humana nos status
- Layout responsivo para desktop e mobile

Sugestão de seções na página:

```text
[Hero Social HUB]
[KPIs principais]
[Distribuição por canal + próximos posts]
[Pipeline visual]
[Biblioteca de criativos]
[Dialog de detalhe]
```

---

## Dados iniciais sugeridos

Vou criar alguns criativos de exemplo para a tela já nascer “viva”, como:

- Reels institucional: Bastidores em obra
- Carrossel técnico: Segurança em painéis elétricos
- Post LinkedIn: Case de eficiência energética
- Story: Visita técnica em campo
- Artigo LinkedIn: Gestão elétrica industrial

Status possíveis:

```text
briefing
production
waiting_approval
approved
ready
posted
```

Na interface, eles aparecerão em português:

```text
Briefing
Em produção
Aguardando aprovação
Aprovado
Pronto
Postado
```

---

## Implementação técnica

### Arquivos a alterar/criar

Provavelmente vou alterar/criar:

- `src/App.tsx` — adicionar rota `/internal/social-hub`
- `src/layouts/InternalLayout.tsx` — adicionar item Social HUB no menu e esconder para usuários sem acesso
- `src/pages/internal/InternalSocialHub.tsx` — nova página principal
- Possivelmente um componente auxiliar dentro de `src/components/social-hub/`, se a página ficar grande

### Sem banco de dados na primeira versão

Para entregar rápido uma primeira versão visual e funcional, recomendo começar com dados locais/mockados dentro da página.

Depois, se você aprovar o fluxo, posso evoluir para uma versão persistente com backend, incluindo:

- Tabela de criativos
- Tabela de permissões do Social HUB
- Histórico de aprovações
- Upload de arquivos/preview
- Links reais de posts publicados
- RLS para permitir acesso apenas a João e Lucas

---

## Resultado esperado

Ao final, João e Lucas terão uma área interna dedicada para controlar o marketing/social da empresa, com visão executiva e operacional em uma única tela:

```text
Social HUB = Dashboard + Pipeline + Biblioteca + Aprovações + Calendário rápido
```

A primeira versão será bonita, estruturada e pronta para validar o fluxo antes de transformar em módulo persistente completo.