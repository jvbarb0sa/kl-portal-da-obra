

# Adicionar edição de parcelas existentes

## O que sera feito
Adicionar um botao de editar (icone Pencil) em cada linha da tabela de parcelas, que abre um dialog pre-preenchido com os dados atuais da parcela, permitindo alterar descricao, valor, vencimento, regras de bloqueio e observacoes.

## Alteracoes

### 1. `src/components/financial/InstallmentsTable.tsx`
- Adicionar estado `editOpen` (Installment | null) para controlar o dialog de edicao
- Adicionar estado `editForm` com os campos editaveis
- Adicionar botao com icone `Pencil` na coluna de acoes de cada linha (antes do botao Pagar)
- Ao clicar, preencher o `editForm` com os dados da parcela e abrir o dialog
- Adicionar dialog de edicao (reutilizando a mesma estrutura do dialog de criacao) com botao "Salvar"
- No submit, chamar `onUpdateInstallment` passando id, projectId e campos alterados

### 2. `src/pages/internal/InternalProjectFinancial.tsx`
- Importar `useUpdateInstallment` do hook existente
- Passar `onUpdateInstallment` como prop para `InstallmentsTable`

### 3. `src/components/financial/InstallmentsTable.tsx` (Props)
- Adicionar `onUpdateInstallment: (data: { id: string; projectId: string; [key: string]: any }) => void` na interface Props

O hook `useUpdateInstallment` ja existe em `useProjectFinancial.ts` e faz o `supabase.from('installments').update(...)`, entao nao precisa de mudanca no backend.

