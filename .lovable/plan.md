

## Corrigir Persistência do Onboarding e Polir Estados de Loading

### Problema 1 — Onboarding sem memória durável
O estado de conclusão do onboarding depende **exclusivamente de localStorage**, que é volátil (limpar cache, trocar navegador, aba anônima). O `profile` pode ter `full_name` vazio (string `""`) por default no banco, fazendo o check `profile.full_name.trim().length > 0` falhar e o modal reaparecer.

### Problema 2 — Botão "Salvando..." sem feedback visual
O botão fica em texto estático "Salvando..." sem spinner, gerando insegurança. O timeout de 3s já existe mas o feedback visual é pobre.

---

### Solução

**1. Adicionar coluna `onboarding_completed` na tabela `profiles`**
- Migration: `ALTER TABLE profiles ADD COLUMN onboarding_completed boolean NOT NULL DEFAULT false;`
- Essa flag é a fonte de verdade. localStorage serve apenas como cache local para evitar queries extras.

**2. Atualizar `InternalOnboarding.tsx` e `ClientOnboarding.tsx`**
- No `useEffect` de visibilidade: checar `profile?.onboarding_completed === true` antes de mostrar. Se true, setar localStorage e retornar.
- No `dismiss`: incluir `onboarding_completed: true` no update do perfil.
- Isso garante que mesmo sem localStorage, o modal não reaparece.

**3. Polir o botão "Confirmar e Acessar" com spinner**
- Substituir texto "Salvando..." por um spinner animado (Loader2 do lucide com `animate-spin`) + texto "Salvando..."
- Adicionar `opacity-80` e `pointer-events-none` durante saving para reforço visual.

**4. Aplicar o mesmo padrão no `ProfileEditDrawer.tsx`**
- O botão "Salvar" também fica como texto estático "Salvando..." — adicionar spinner consistente.

### Arquivos modificados
1. **Migration SQL** — adicionar `onboarding_completed` em `profiles`
2. `src/components/InternalOnboarding.tsx` — checar flag do banco, salvar flag no dismiss, spinner no botão
3. `src/components/ClientOnboarding.tsx` — mesmo tratamento
4. `src/components/profile/ProfileEditDrawer.tsx` — spinner no botão Salvar

