

## Plano: Fundir seções do menu para otimizar espaço

### Situação atual
O menu lateral tem 3 seções com labels separadas:
- **Principal** (3 itens): Dashboard, Projetos, Custos
- **Operacional** (5 itens): Equipe, Empresas, Timeline, Agenda, Usuários
- **Comunicação** (2 itens): Chat, Análises

Total: 10 itens + 3 labels de seção = muita altura vertical.

### Proposta
Fundir **Operacional** e **Comunicação** em uma única seção chamada **Gestão**, resultando em:

- **Principal** — Dashboard, Projetos, Custos
- **Gestão** — Equipe, Empresas, Timeline, Agenda, Chat, Análises, Usuários

Isso elimina 1 label de seção e reduz a fragmentação visual sem perder nenhum item.

Opcionalmente, podemos também reordenar para manter itens de uso frequente no topo: Equipe, Chat, Agenda, Empresas, Timeline, Análises, Usuários.

### Alteração técnica
Arquivo único: `src/layouts/InternalLayout.tsx`
- Remover o array `comunicacaoItems` e mesclar seus itens no array `operacionalItems` (renomeado conceitualmente para "Gestão")
- Atualizar a chamada de `<NavSection>` de 3 para 2 seções, com o novo label "Gestão"

