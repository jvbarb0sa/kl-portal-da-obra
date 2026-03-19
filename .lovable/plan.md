

## Limpar banco de dados e validar end-to-end

### Estado atual do banco
O banco esta ativo com dados de teste:
- 4 projetos, 3 clientes, 14 stages, 7 updates, 3 comments, 8 documents, 4 calls, 7 costs, 6 team_members, 11 checklist_items
- 6 usuarios auth (joao, lucas, ricardo, ricardo@almeira typo, test-internal, admin@kl-test)
- Profiles e roles configurados

### Plano

**1. Limpar dados de negocio (manter auth/profiles/roles intactos)**

Deletar na ordem correta (dependencias primeiro):
```sql
DELETE FROM checklist_items;
DELETE FROM comments;
DELETE FROM costs;
DELETE FROM documents;
DELETE FROM calls;
DELETE FROM updates;
DELETE FROM stages;
DELETE FROM projects;
DELETE FROM clients;
DELETE FROM team_members;
```

Isso deixa o painel "zerado" — sem projetos, sem clientes, sem equipe. Os usuarios auth, profiles e roles continuam funcionando normalmente.

**2. Validar end-to-end via browser automation**

Testar o fluxo completo:
- Login com `joao@klengenharia.com.br` (dual role)
- Verificar dashboard interno carrega vazio (sem erros)
- Criar uma empresa pelo wizard novo (testar mascaras CNPJ/telefone)
- Criar um projeto vinculado a essa empresa
- Trocar para portal do cliente via switcher
- Verificar que o portal do cliente carrega sem erros
- Logout e login com `lucas@klengenharia.com.br` para validar onboarding

**3. Corrigir qualquer problema encontrado durante os testes**

Bugs encontrados serao corrigidos imediatamente durante a validacao.

### Arquivos que podem precisar de ajustes
- Paginas de dashboard/listagem: garantir que lidam bem com listas vazias (empty states)
- Stores: garantir que nao quebram com arrays vazios

