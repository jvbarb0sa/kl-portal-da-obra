Vou corrigir o controle de acesso do Social HUB para ficar exatamente como você pediu: aparecer sempre para estes dois e-mails e para ninguém além deles.

Plano:

1. Trocar a regra atual baseada em nome
   - Hoje o menu usa uma verificação frágil: procura “joao” ou “lucas” no nome/e-mail.
   - Vou substituir por uma lista explícita de e-mails autorizados:
     - `lucaslessa@klengeletrica.com.br`
     - `joao@klengenharia.com.br`

2. Aplicar a mesma regra nos dois pontos críticos
   - Menu lateral interno: para o item “Social HUB” aparecer só para esses e-mails.
   - Página `/internal/social-hub`: para bloquear acesso direto caso alguém tente digitar a rota manualmente.

3. Normalizar o e-mail antes de comparar
   - Converter para minúsculas.
   - Remover espaços antes/depois.
   - Assim `Joao@...`, ` joao@... ` etc. continuam funcionando.

4. Evitar divergência futura
   - Criar uma função/constante única de acesso ao Social HUB e reutilizar no menu e na página.
   - Isso evita acontecer de novo: menu escondendo mas rota liberando, ou rota bloqueando mas menu aparecendo.

5. Manter segurança no backend
   - As tabelas do Social HUB já têm RLS para usuários internos.
   - Essa alteração será uma restrição adicional na interface para os dois e-mails autorizados, sem abrir acesso para outros usuários.

Resultado esperado:
- João (`joao@klengenharia.com.br`) sempre verá “Social HUB”.
- Lucas (`lucaslessa@klengeletrica.com.br`) sempre verá “Social HUB”.
- Qualquer outro usuário interno não verá o item e verá bloqueio se tentar acessar a rota direta.