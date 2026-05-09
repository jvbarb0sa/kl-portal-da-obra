## Diagnóstico honesto antes do plano

Antes de prometer "apagar o shell antigo", preciso te dizer o que encontrei na varredura do projeto agora:

**O shell antigo da sua imagem (`PRINCIPAL` / `OPERACIONAL` / "Visão Geral" / "Minhas Obras" / "Equipe Técnica" na sidebar) NÃO existe mais no código.**

Evidências:
- Só existe **um** layout do portal cliente: `src/layouts/ClientLayout.tsx`. Ele já está com as seções `Geral / Acompanhar / Decidir / Falar com a KL` e os itens `Resumo / Obras / Atualizações / Documentos / Aprovações / Chamadas / Equipe`.
- Não existe outro arquivo `ClientLayout*`, `ClientSidebar*` ou shell legado em `src/`.
- Busca global por `PRINCIPAL`, `OPERACIONAL`, `Visão Geral`, `Equipe Técnica` no portal cliente: **zero ocorrências**.
- O screenshot que tirei agora do `/client/dashboard` mostra a versão NOVA já renderizando.

As únicas ocorrências residuais de termos antigos são legítimas (não são o shell):
- `ClientTour.tsx` → texto do tour referenciando "Minhas Obras" (apenas tooltip).
- `ClientProjects.tsx` → título H1 da própria página de obras.
- `ProjectDetailHero.tsx` → label do botão "voltar".
- `InternalAnalytics.tsx` → string "Visão Geral" no portal interno (não no cliente).

**Conclusão:** o que você está vendo na tela é quase certamente **cache do navegador / Service Worker / preview**, não código legado. Nenhum arquivo precisa ser deletado para o shell antigo "morrer" — ele já morreu.

---

## Plano

Em vez de fingir que vou apagar arquivos inexistentes, vou (a) provar que o legado não está mais no código, (b) blindar o projeto contra regressão futura e (c) limpar os termos residuais para reduzir ruído.

### 1. Blindagem anti-regressão (teste automatizado)

Criar `src/test/client-shell.test.ts` que falha o build se qualquer um destes termos voltar ao `ClientLayout.tsx`:
- `PRINCIPAL`, `OPERACIONAL` (labels de seção antigos)
- `Visão Geral`, `Minhas Obras`, `Equipe Técnica`, `Cronograma` (rótulos de item antigos)
- `Portal do cliente` (eyebrow já banido)

Assim, qualquer tentativa minha (ou de qualquer geração futura) de reintroduzir o shell antigo quebra o CI imediatamente.

### 2. Limpeza dos termos residuais no portal cliente

- `ClientTour.tsx`: trocar `'Minhas Obras'` → `'Obras'` e `'Cronograma'` → `'Atualizações'` para alinhar ao shell novo.
- `ProjectDetailHero.tsx`: trocar label do voltar `'Minhas Obras'` → `'Obras'`.
- `ClientProjects.tsx`: manter título da página como decisão editorial — confirmar com você se também quer renomear (ver pergunta no fim).

### 3. Reforço da memória travada

Atualizar `mem/design/client-portal-baseline.md` com bloco explícito:
> **Shell oficial:** Geral / Acompanhar / Decidir / Falar com a KL.
> **Itens:** Resumo, Obras, Atualizações, Documentos, Aprovações, Chamadas, Equipe.
> **Proibido reintroduzir:** PRINCIPAL, OPERACIONAL, "Visão Geral", "Minhas Obras", "Equipe Técnica", "Cronograma" como labels de navegação.

### 4. Instruções para você matar o cache (causa real do problema)

Como o shell antigo não está mais no bundle, basta forçar o preview a recarregar sem cache:
- Hard refresh: `Ctrl+Shift+R` (ou `Cmd+Shift+R` no Mac).
- Se persistir: abrir DevTools → Application → Service Workers → **Unregister** → Storage → **Clear site data**.
- Em último caso: abrir o preview em aba anônima.

---

## O que NÃO vou fazer (e por quê)

- **Não vou deletar `ClientLayout.tsx` "antigo"** — ele não existe; o arquivo atual já é o novo.
- **Não vou criar um novo shell** — isso seria regressão sobre o baseline travado em memória.
- **Não vou remover `ClientTour`, `MobileBottomNav` ou `PortalSwitcher`** — fazem parte do shell novo aprovado.

---

## Pergunta antes de executar

Você confirma que o que viu é o screenshot/cache (e não o preview ao vivo agora)? Se sim, executo os 4 passos acima. Se você ainda está vendo a sidebar com "PRINCIPAL/OPERACIONAL" no preview **depois de um hard refresh**, me avise — isso seria um bug diferente (provavelmente Service Worker velho) e o tratamento muda.
