

## Redesign do Perfil — Layout Horizontal (Desktop)

### Problema
A página de perfil usa `max-w-2xl mx-auto` com cards empilhados verticalmente, desperdiçando o espaço horizontal em telas grandes (1709px de viewport).

### Solução
Converter para layout de **2 colunas no desktop** (coluna fixa esquerda + coluna principal direita), mantendo coluna única no mobile.

### Layout Desktop (md+)

```text
┌──────────────────────┬────────────────────────────────────┐
│  Identidade (sticky) │  Empresa                           │
│  ┌──────────────┐    │  Projetos Vinculados               │
│  │   Avatar     │    │  Permissões                        │
│  │   Nome       │    │  Notificações                      │
│  │   Cargo      │    │  Segurança                         │
│  │   [Editar]   │    │  Atividade Recente                 │
│  └──────────────┘    │                                    │
└──────────────────────┴────────────────────────────────────┘
```

### Mudanças

**Ambos os arquivos** (`InternalProfile.tsx` e `ClientProfile.tsx`):

1. **Container**: trocar `max-w-2xl mx-auto` por `max-w-6xl mx-auto` com `md:grid md:grid-cols-[300px_1fr] md:gap-8`
2. **Coluna esquerda (sticky)**: card de identidade com avatar, nome, cargo, botão editar — com `md:sticky md:top-6 md:self-start`
3. **Coluna direita**: todos os demais cards empilhados (empresa, projetos, permissões, notificações, segurança, atividade)
4. **Form de edição**: quando ativo, aparece como primeiro card na coluna direita (substituindo temporariamente a lista)
5. **Mobile**: mantém layout vertical single-column como está hoje

### Arquivos
- `src/pages/internal/InternalProfile.tsx`
- `src/pages/client/ClientProfile.tsx`

