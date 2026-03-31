

## Importação de etapas via planilha .xlsx

### O que será feito
Adicionar um botão "Importar Etapas" ao lado do "Nova Etapa" na aba de etapas do projeto interno. O fluxo segue o mesmo padrão do `ImportInstallmentsWizard` (3 passos: Upload → Preview → Confirmar).

A planilha modelo tem 2 abas:
1. **Cadastro de Profissionais** — lista de nomes que aparecem como opções de responsável
2. **Etapas** — colunas: Nome Etapa, Responsável, Data Início, Data Entrega

### Fluxo do usuário
1. Clica "Importar" → abre wizard
2. Pode baixar o modelo .xlsx (gerado dinamicamente com a aba de profissionais + aba de etapas)
3. Arrasta/seleciona o arquivo preenchido
4. Preview com validação (nome obrigatório, datas obrigatórias, responsável mapeado contra membros da equipe)
5. Confirma → cria todas as etapas em sequência via `useAddStage`

### Arquivos

**1. Novo: `src/components/ImportStagesWizard.tsx`**
- Wizard de 3 passos baseado no padrão do `ImportInstallmentsWizard`
- Parsing do .xlsx: lê aba "Etapas" (ou primeira aba com colunas relevantes), mapeia colunas por nome
- Validação: nome obrigatório, datas válidas, responsável comparado com `getTeamMembers()` (match por nome)
- Template download: gera .xlsx com 2 abas (Profissionais pré-preenchida com membros da equipe atual, Etapas com exemplo)
- Importação: chama `useAddStage` para cada linha válida selecionada

**2. Editar: `src/pages/internal/InternalProjectDetail.tsx`**
- No `StagesTab`, adicionar botão "Importar" ao lado de "Nova Etapa"
- Renderizar `ImportStagesWizard` com estado open/close
- Passar `projectId`, `existingStages` (para calcular order)

### Detalhes técnicos
- Mapeamento de responsável: compara nome da planilha com `teamMembers` por similaridade (lowercase, trim). Se não encontrar, sinaliza como erro na linha
- Order das etapas importadas: `existingStages.length + 1, +2, +3...`
- Usa `xlsx` (já instalado no projeto) para parsing e geração do template

