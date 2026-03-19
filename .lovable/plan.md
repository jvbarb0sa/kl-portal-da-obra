

## Upload real de avatar no onboarding

### O que existe hoje
- Ambos onboardings (`InternalOnboarding.tsx`, `ClientOnboarding.tsx`) capturam o arquivo de avatar e criam um preview local via `URL.createObjectURL`, mas **nunca fazem upload** — o arquivo é descartado ao salvar.
- Já existe um bucket `company-assets` (público), mas nenhum bucket para avatars.
- A tabela `profiles` já tem coluna `avatar_url`.

### Plano

**1. Criar bucket `avatars` (público) via migration**

```sql
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

-- RLS: usuários autenticados podem fazer upload no próprio path
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- RLS: qualquer autenticado pode ver avatars
CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'avatars');

-- RLS: usuários podem atualizar/deletar próprio avatar
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
```

**2. Adicionar lógica de upload nos dois onboardings**

Em ambos `InternalOnboarding.tsx` e `ClientOnboarding.tsx`:
- Guardar o `File` object selecionado em um state `avatarFile`
- No `handleAvatarChange`: setar tanto `avatarFile` quanto `avatarPreview`
- No `dismiss` (ao salvar): fazer upload para `avatars/{userId}/avatar.{ext}` via `supabase.storage.from('avatars').upload(...)`, obter a URL pública, e incluir `avatar_url` no `profiles.update()`

A lógica de upload será idêntica nos dois componentes — cerca de 15 linhas adicionais em cada.

### Arquivos afetados

| Arquivo | Mudança |
|---|---|
| Migration SQL | Criar bucket `avatars` + RLS policies |
| `src/components/InternalOnboarding.tsx` | Adicionar state `avatarFile`, upload no `dismiss`, salvar `avatar_url` |
| `src/components/ClientOnboarding.tsx` | Mesma mudança |

