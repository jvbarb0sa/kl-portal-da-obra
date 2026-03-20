
Diagnóstico atualizado:

- O problema não é só visual nem só do fluxo do React.
- A correção anterior do `AuthProvider` já está presente no código atual.
- O bloqueio principal agora é que o backend de autenticação está falhando no `POST /token`, então o login às vezes fica em “Acessando…” e depois retorna erro vazio.

Evidências já encontradas:
- Logs de auth com `500` e `504` no `/token`
- Mensagens como `Database error querying schema`, `context deadline exceeded` e `failed to connect ... supabase_auth_admin`
- A tela mostra `{}` porque o `Login.tsx` hoje tenta exibir `err.message` bruto mesmo quando a resposta vem malformada ou vazia

Plano de correção:

1. Fortalecer o fluxo do `Login.tsx`
- Colocar timeout explícito no `signInWithPassword`
- Fazer 1 retry automático apenas para falhas transitórias (`500`, `504`, timeout, network`)
- Garantir que o botão sempre saia de `Acessando…` quando a autenticação falhar
- Trocar o erro `{}` por mensagens claras em português, por exemplo:
  - “Serviço de autenticação temporariamente indisponível”
  - “Não foi possível validar seu acesso agora, tente novamente em instantes”

2. Blindar o estado de autenticação no `AuthProvider.tsx`
- Adicionar tratamento explícito de erro no fetch de `user_roles` e `profiles`
- Evitar qualquer caminho silencioso que deixe `loading` indefinidamente ativo
- Separar melhor “sessão autenticada” de “permissões carregadas”, para não parecer que o login travou quando na verdade a falha foi na carga de roles

3. Melhorar o pós-login para não parecer travado
- Revisar o gate entre `ProtectedRoute` e `DataProvider`
- Se os dados das páginas falharem após o login, exibir erro de carregamento com retry, em vez de parecer que o usuário ainda está “entrando”
- Manter feedback visual consistente entre login, autenticação e carregamento de dados

4. Revisar a causa backend ligada ao projeto
- Revalidar os objetos ligados à auth já existentes no banco (`profiles`, `user_roles`, triggers em `auth.users`, helpers de acesso)
- Confirmar se há algum objeto do projeto interferindo no fluxo de autenticação
- Se eu identificar algo do projeto causando a instabilidade, incluir a migração corretiva mínima necessária
- Se não houver interferência do projeto, manter a correção focada em resiliência de app e tratamento de erro, porque os logs atuais têm cara de falha transitória de infraestrutura/auth e não de lógica do formulário

5. Validar o fluxo completo
- Testar login de Cliente e Equipe
- Testar no preview e no publicado
- Confirmar 3 cenários:
  - sucesso navega corretamente
  - falha transitória volta o botão ao normal e mostra mensagem amigável
  - mismatch de portal continua funcionando sem travar

Arquivos que devem entrar na correção:
- `src/pages/Login.tsx`
- `src/components/AuthProvider.tsx`
- `src/components/ProtectedRoute.tsx`
- `src/components/DataProvider.tsx`
- possivelmente uma migration, mas só se a revisão do backend mostrar causa dentro do projeto

Prioridade de execução:
1. corrigir UX travada do login
2. tratar erros vazios e timeout
3. revisar carga de roles/profile
4. aplicar ajuste de backend apenas se houver evidência concreta no projeto

Detalhe técnico importante:
Hoje o código já corrige a desmontagem da tela de login, então repetir apenas aquela mudança não resolve este caso. O próximo passo certo é atacar falha transitória do `signInWithPassword`, normalização de erro e robustez do estado após autenticação.
