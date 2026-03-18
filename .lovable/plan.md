

## Plano: Perfil do Cliente no Portal

Duas mudanças:

### 1. Sidebar — mover bloco de perfil acima da barra de ações

No `ClientLayout.tsx`, reestruturar o rodapé da sidebar para que o bloco do usuário (avatar + nome) fique **acima** da linha divisória (`border-t`), e o botão "Sair" fique abaixo. O bloco de perfil será clicável e navegará para `/client/profile`.

### 2. Criar página de perfil do cliente

**Criar `src/pages/client/ClientProfile.tsx`** — cópia adaptada do `InternalProfile.tsx` com dados do cliente:
- Nome: Ricardo Almeida, Iniciais: RA, Empresa: Almeida Inc.
- Campos editáveis: nome, e-mail, telefone
- Upload de foto de perfil
- Formulário de alteração de senha
- Mesma estrutura visual (cards de info, edição, senha)

**Editar `src/App.tsx`** — adicionar rota `/client/profile` dentro do `ClientLayout`.

**Editar `src/layouts/ClientLayout.tsx`** — tornar o bloco de perfil um link para `/client/profile` e reposicionar acima do separador.

