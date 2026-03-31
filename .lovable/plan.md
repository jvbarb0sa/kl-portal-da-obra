

## Expandir dados do Cartão CNPJ no wizard de criação

O "tipo de quadro" já foi removido. Falta expandir a busca CNPJ para exibir todos os dados do cartão CNPJ e auto-preencher campos.

### O que muda

**1. Expandir `CnpjResult` interface** para incluir todos os campos retornados pela BrasilAPI:
- `data_inicio_atividade` (data de abertura)
- `porte`
- `cnae_fiscal_descricao` (atividade econômica principal)
- `natureza_juridica` (descrição da natureza jurídica)
- `logradouro`, `numero`, `complemento`, `bairro`, `municipio`, `uf`, `cep` (endereço)
- `email`, `ddd_telefone_1` (contato)
- `descricao_situacao_cadastral`

**2. Redesenhar o card "CNPJ encontrado"** — ao invés de mostrar apenas razão social + CNPJ + situação, exibir um card organizado em seções:
- **Razão Social** + Nome Fantasia
- **CNPJ** formatado + **Situação Cadastral** (badge)
- **Data de Abertura** + **Porte**
- **Atividade Econômica Principal**
- **Natureza Jurídica**
- **Endereço completo** (montado automaticamente)
- **Email** + **Telefone** (quando disponíveis)

Layout: grid de 2 colunas para dados curtos (abertura/porte), full-width para dados longos (atividade, endereço).

**3. Auto-preencher o campo "Endereço da obra" (Passo 2)** com o endereço retornado pelo CNPJ, permitindo edição manual.

**4. Passar dados extras ao criar o cliente** — incluir email e telefone no `addClientMutation` se disponíveis na resposta CNPJ.

### Arquivos alterados
- `src/components/CreateProjectWizard.tsx` — única alteração

