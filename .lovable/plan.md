

## Validação cruzada BrasilAPI + CGU para dados completos da empresa

### Problema atual
- BrasilAPI é consultada no frontend (dados cadastrais do CNPJ)
- CGU é consultada separadamente via edge function (sanções, contratos, licitações)
- Não há validação cruzada entre as duas fontes
- A API da CGU também retorna dados cadastrais da empresa que podem complementar/validar os da BrasilAPI

### O que muda

**1. Expandir a edge function `cgu-lookup`** para também consultar o endpoint de dados cadastrais da CGU (`/api-de-dados/fornecedores/cnpj/{cnpj}` ou equivalente), retornando os dados da empresa segundo o governo federal além de sanções/contratos/licitações.

**2. Mover a busca CNPJ da BrasilAPI para a edge function** — em vez de chamar BrasilAPI direto do frontend, a edge function faz as duas chamadas (BrasilAPI + CGU) em paralelo e retorna um objeto unificado com:
- Dados da BrasilAPI (razão social, fantasia, endereço, CNAE, etc.)
- Dados da CGU (fornecedor federal, sanções, contratos, licitações)
- Flag `validated: true` quando os dados coincidem entre as duas fontes
- Divergências sinalizadas (ex: razão social diferente entre fontes)

**3. Atualizar o hook `useCguLookup`** para retornar o objeto unificado com dados de ambas as fontes, substituindo a chamada direta à BrasilAPI no wizard.

**4. Atualizar o wizard `CreateProjectWizard`** para:
- Fazer uma única chamada (à edge function) em vez de duas separadas
- Exibir badge de "Dados validados" quando BrasilAPI e CGU concordam
- Mostrar alerta de divergência quando houver diferenças entre as fontes
- Preencher o card CNPJ com dados consolidados de ambas as fontes

**5. Atualizar o `CguPanel`** (página do cliente) para também exibir os dados completos da empresa vindos da CGU (dados de fornecedor federal).

### Arquivos alterados
- `supabase/functions/cgu-lookup/index.ts` — adicionar chamada à BrasilAPI + endpoint de fornecedor CGU, retornar objeto unificado
- `src/hooks/useCguLookup.ts` — expandir interfaces para incluir dados cadastrais unificados
- `src/components/CreateProjectWizard.tsx` — remover `fetchCNPJ` direto, usar hook unificado, mostrar validação cruzada
- `src/components/CguPanel.tsx` — exibir dados completos do fornecedor federal

### Detalhes técnicos

A edge function fará em paralelo:
```text
BrasilAPI ──► razao_social, fantasia, endereço, CNAE, porte, situação
CGU /ceis   ──► sanções CEIS
CGU /cnep   ──► sanções CNEP
CGU /cepim  ──► sanções CEPIM
CGU /contratos ──► contratos federais
CGU /licitacoes ──► licitações
CGU /fornecedores ──► dados cadastrais do fornecedor federal
```

Retorno unificado com campo `crossValidation` indicando se razão social e situação cadastral batem entre as fontes.

