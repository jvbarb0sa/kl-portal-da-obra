

## Plano: Onboarding Estruturado (2 etapas) + ClientProfile Completo (7 seções)

### Estado atual

- **InternalProfile**: Ja tem as 7 secoes completas. Nenhuma mudanca necessaria.
- **ClientProfile**: Versao simples com apenas identidade, info basica e senha. Precisa ser expandido para 7 secoes.
- **ClientOnboarding / InternalOnboarding**: Sao tours de apresentacao (5 slides informativos). Precisam ser reescritos como onboarding estruturado de 2 etapas com formulario.

### Mudancas

#### 1. `src/components/ClientOnboarding.tsx` — Reescrever como 2 etapas

- **Etapa 1 (Identidade)**: Formulario com nome completo, cargo, avatar opcional. Mesmo visual do card de edicao do perfil.
- **Etapa 2 (Confirmar Vinculos)**: Mostrar empresa vinculada (Almeida Inc., CNPJ mock) + projeto vinculado (primeiro projeto do cliente c1). Botao "Confirmar acesso".
- Manter animacoes de transicao (slide/fade) existentes.
- Persistir no localStorage (`client-onboarding-done`).

#### 2. `src/components/InternalOnboarding.tsx` — Reescrever como 2 etapas

- **Etapa 1 (Identidade)**: Nome, cargo, avatar.
- **Etapa 2 (Confirmar Vinculos)**: KL Engenharia + CNPJ + todos os projetos. Botao "Confirmar acesso".
- Mesmo padrao visual e localStorage (`internal-onboarding-done`).

#### 3. `src/pages/client/ClientProfile.tsx` — Expandir para 7 secoes

Copiar estrutura exata do InternalProfile, adaptando dados para o cliente Ricardo Almeida:

1. **Identidade** — header + form de edicao (nome, cargo, avatar; email read-only)
2. **Empresa** — read-only: Almeida Inc., CNPJ, contato
3. **Projetos Vinculados** — projetos do cliente c1 com status, etapa, progresso, botao acessar (`/client/projects/:id`)
4. **Permissoes** — tipo "Cliente" com descricao
5. **Notificacoes** — toggles (Switch)
6. **Seguranca** — alterar senha + sessoes ativas + encerrar todas
7. **Atividade** — acoes recentes mock do cliente

### Componentes reutilizados

Card, Badge, Progress, Switch, Button, Input, Label, Separator, Camera, useToast, useNavigate. Nenhum componente novo.

### Arquivos editados

- `src/components/ClientOnboarding.tsx`
- `src/components/InternalOnboarding.tsx`
- `src/pages/client/ClientProfile.tsx`

