

## Wizard premium multi-step para criacao de projeto

### Contexto
O `CreateClientDialog` ja implementa o padrao wizard premium com 3 steps, animacoes de transicao, `StepIndicator`, `ValidIcon`, `SuccessCheck`, e staggered fade na confirmacao. O dialog de criacao de projeto em `InternalProjects.tsx` e um formulario simples inline. Vamos transformar apenas a **criacao** em wizard (edicao permanece como dialog simples).

### Arquitetura

**Novo componente: `CreateProjectWizard.tsx`**

Wizard de 3 etapas seguindo o mesmo padrao visual do `CreateClientDialog`:

| Step | Titulo | Campos |
|------|--------|--------|
| 0 - Identidade | "Sobre a obra" | Nome*, Descricao, Endereco |
| 1 - Configuracao | "Planejamento" | Cliente* (Select + botao nova empresa), Datas (inicio/prazo*), Orcamento, Status |
| 2 - Confirmacao | "Revise os dados" | Cards resumo com icones animados (stagger) |

Componentes reutilizados do padrao existente:
- `StepIndicator` (pill animado)
- `ValidIcon` (checkmark inline)
- `SuccessCheck` (circulo animado ao criar)
- Transicoes com `translate-x` + `opacity`

Icones por step: `Building2`, `CalendarDays`, `Check`

### Mudancas em `InternalProjects.tsx`

- Extrair o dialog de criacao para usar `<CreateProjectWizard>` 
- Manter o dialog de edicao simples existente como esta
- O botao "Novo Projeto" e o CTA do empty state abrem o wizard
- Prop `clients` passada ao wizard para o Select de cliente
- Callback `onCreated` dispara `addProject` e fecha

### Arquivos afetados

| Arquivo | Mudanca |
|---|---|
| `src/components/CreateProjectWizard.tsx` | Novo — wizard 3 steps |
| `src/pages/internal/InternalProjects.tsx` | Importar wizard, separar dialog de criacao vs edicao |

