
# Plano: Conteudo ocupa tela inteira

## Problema
Todas as paginas do portal do cliente usam `max-w-[1100px]` (ou `max-w-[1200px]` no Cronograma) sem `mx-auto`, fazendo o conteudo ficar alinhado a esquerda e nao preencher o espaco disponivel.

## Solucao
Remover o `max-w-[1100px]` / `max-w-[1200px]` de todas as paginas do portal do cliente para que o conteudo ocupe 100% da largura disponivel.

### Arquivos a editar (7 paginas)
1. **`src/pages/client/ClientDashboard.tsx`** — remover `max-w-[1100px]`
2. **`src/pages/client/ClientProjects.tsx`** — remover `max-w-[1100px]`
3. **`src/pages/client/ClientTimeline.tsx`** — remover `max-w-[1200px]`
4. **`src/pages/client/ClientDocuments.tsx`** — remover `max-w-[1100px]`
5. **`src/pages/client/ClientCalls.tsx`** — remover `max-w-[1100px]`
6. **`src/pages/client/ClientTeam.tsx`** — remover `max-w-[1100px]`
7. **`src/pages/client/ClientProfile.tsx`** — remover `max-w-[1100px]` (ja tem `mx-auto`, apenas remover o max-w)

Cada alteracao e uma unica linha: remover a classe `max-w-[1100px]` ou `max-w-[1200px]` do div wrapper principal.
