

## Plano: Criar página de Perfil do Usuário

O usuário quer uma tela/página de perfil em vez de apenas um popover. Vou criar a página e fazer o clique no bloco de perfil do sidebar navegar para ela.

### Alterações

1. **Criar `src/pages/internal/InternalProfile.tsx`** — Página de perfil com:
   - Avatar grande "KL" com fundo escuro arredondado
   - Nome "Karla Lima" e subtítulo "Admin · KL Engenharia"
   - Seções de informações: email, telefone, cargo, empresa
   - Visual consistente com o design do app (cards, tipografia existente)

2. **`src/App.tsx`** — Adicionar rota `profile` dentro do bloco `/internal`:
   ```
   <Route path="profile" element={<InternalProfile />} />
   ```

3. **`src/layouts/InternalLayout.tsx`** — Remover o `Popover` do bloco de perfil e transformar em um `Link` para `/internal/profile`. Remover imports do Popover.

