## Diagnóstico

**Sintoma:** `kl-portal-da-obra.lovable.app` carrega em branco com este erro no console:

```
Uncaught Error: supabaseUrl is required.
  at Ai (client-Cvo56i4m.js:24)
  at new Mi (...)
```

**Causa raiz:** o build atualmente publicado foi gerado **sem** as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Como `src/integrations/supabase/client.ts` chama `createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, …)` no topo do bundle e essas duas vars vêm `undefined`, o SDK do Supabase lança a exceção **antes** do React montar — daí a tela 100% branca, sem nenhum elemento da UI.

**Por que só o publicado quebra:**
- No preview do Lovable (`id-preview--…lovableproject.com`) o `.env` é injetado automaticamente pela integração Lovable Cloud → as vars existem → o app renderiza normalmente (validei agora: dashboard e Central de Sinais carregam, requisições Supabase retornando 200).
- O backend Lovable Cloud está saudável (`cloud_status: ACTIVE_HEALTHY`).
- O build publicado, porém, foi feito num momento em que essas envs não estavam disponíveis para o pipeline de publish.

Isso é o caso conhecido descrito na base de conhecimento Lovable para projetos Vite + Cloud: o `.env` é gitignorado e gerenciado pela integração; um publish disparado com a integração ainda não totalmente provisionada gera um bundle "cego".

## Plano de correção

**Não há mudança de código a fazer.** O código do `client.ts` está correto e o `.env` está bom no sandbox (provado pelo preview funcional). A correção é operacional:

### Passo 1 — Republicar o app
Abrir o menu **Publish** no Lovable e clicar em **Publish** novamente. Isso dispara um novo build, agora com as envs `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` presentes (mesmas que o preview já usa).

### Passo 2 — Validar
Após o publish concluir (~1 min):
1. Abrir `https://kl-portal-da-obra.lovable.app` em janela anônima (evita cache do bundle antigo).
2. Esperar carregar a tela de login (não pode mais ficar branca).
3. Abrir o console (F12) e confirmar que **não** aparece `supabaseUrl is required`.
4. Fazer login e validar que o dashboard renderiza.

### Passo 3 — Se ainda assim ficar branco após republicar
Caminho de contingência (só se Passo 1 não resolver):
1. Ir em **Connectors → Lovable Cloud** e clicar em **Refresh** / reconectar a integração.
2. Republicar de novo.
3. Se persistir, abrir suporte Lovable — pode ser que o pipeline de publish esteja sem acesso ao secret store da workspace.

## Observações técnicas

- **Não vou alterar `src/integrations/supabase/client.ts`** — é arquivo auto-gerado e modificá-lo manualmente quebra a integração.
- **Não vou hardcodar URL/anon key** no código — apesar de funcionar, é antipattern: bloqueia rotação de chaves e mistura ambientes.
- Os outros warnings que apareceram no console (JQMIGRATE, content_reporter.js da extensão Chrome) são **ruído de extensões do navegador**, não têm relação com o branco.

## Pós-correção

Quando estiver publicado e funcionando, podemos seguir com o próximo salto de produto que estávamos planejando (**Inbox Operacional**, fechando o ciclo "Central de Sinais → ação → execução").