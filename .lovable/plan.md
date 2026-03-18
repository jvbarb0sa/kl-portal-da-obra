

## Plano: Fluxo de Acesso por Convite

### Resumo

Criar tela de ativacao (`/activate`), remover Google sign-in do login, e ajustar onboarding para nao ter "Pular introducao". Login page fica visualmente igual exceto remocao do bloco Google OAuth.

### Mudancas

#### 1. `src/pages/Activate.tsx` — Nova pagina

Tela de ativacao com mesmo layout split do Login (branding esquerda, form direita). Simula usuario chegando via link de convite com token na URL (`/activate?token=xxx`).

Form:
- Nome completo (Input)
- Cargo (Input)
- Senha (Input type=password)
- Confirmar senha (Input type=password)
- Botao "Ativar conta"

Validacoes: senha minimo 6 chars, senhas devem coincidir, nome obrigatorio. Ao ativar, salva `activated` no localStorage e redireciona para `/login` com toast de sucesso.

Usa mesmos componentes: Button, Input, Label, useToast, logoDark. Mesmo visual do Login (mesma estrutura de layout).

#### 2. `src/pages/Login.tsx` — Ajustes minimos

- Remover bloco de Google OAuth (linhas 124-147: divider "ou" + botao Google) para ambos os roles
- Manter todo o resto identico: role toggle, form, reset password dialog
- Adicionar validacao mock: se email/password vazios, mostrar toast de erro em vez de navegar direto

#### 3. `src/components/ClientOnboarding.tsx` — Remover "Pular introducao"

- Remover botao "Pular introducao" (linhas 216-223)
- Onboarding passa a ser obrigatorio — nao pode ser pulado

#### 4. `src/components/InternalOnboarding.tsx` — Remover "Pular introducao"

- Mesmo ajuste: remover botao "Pular introducao" (linhas 218-225)

#### 5. `src/App.tsx` — Adicionar rota `/activate`

- Import Activate page
- Adicionar `<Route path="/activate" element={<Activate />} />`

### Arquivos

| Arquivo | Acao |
|---------|------|
| `src/pages/Activate.tsx` | Criar |
| `src/pages/Login.tsx` | Editar (remover Google OAuth, add validacao basica) |
| `src/components/ClientOnboarding.tsx` | Editar (remover skip) |
| `src/components/InternalOnboarding.tsx` | Editar (remover skip) |
| `src/App.tsx` | Editar (add rota) |

