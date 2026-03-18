

## Plano: Perfil Interno Completo (7 seções)

Expandir `InternalProfile.tsx` para ter a mesma estrutura operacional completa, adaptada para o contexto interno (admin/gerente).

### Dados mock inline

Perfil de Karla Lima (Admin, KL Engenharia) com:
- Empresa: KL Engenharia, CNPJ: 12.345.678/0001-90, contato: contato@klengenharia.com.br
- Projetos vinculados: importar de `mock.ts` (todos os 4 projetos)
- Permissão: `admin`
- Notificações: toggles para atualizações, alertas, documentos
- Sessões ativas: desktop + mobile mock
- Atividade recente: 5 ações mock

### Seções (mesma ordem do ClientProfile)

1. **Identidade** — header card com avatar, nome, cargo + botão editar. Formulário de edição com nome, cargo, avatar. E-mail read-only.
2. **Empresa** — read-only card com nome, CNPJ, contato principal.
3. **Projetos Vinculados** — lista dos projetos com nome, status (Badge), etapa atual, barra de progresso (Progress) e botão "Acessar" (navega para `/internal/projects/:id`).
4. **Permissões** — card mostrando tipo de acesso (admin) com descrição.
5. **Notificações** — toggles (Switch) para atualizações de projeto, alertas de risco, novos documentos.
6. **Segurança** — alterar senha + lista de sessões ativas + botão "Encerrar todas as sessões".
7. **Atividade** — lista de ações recentes com ícone, descrição, timestamp.

### Arquivo editado

- `src/pages/internal/InternalProfile.tsx` — reescrever com as 7 seções, importando `projects`, `stages` de `mock.ts`, usando componentes existentes: Card, Badge, Progress, Switch, Button, Input, Label, Separator.

### Componentes reutilizados

Card, CardHeader, CardTitle, CardContent, Badge, Progress, Switch, Button, Input, Label, Separator, useNavigate, useToast. Nenhum componente novo.

