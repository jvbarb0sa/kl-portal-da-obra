

## Tornar o botão "Alterar Logo" funcional

O botão atualmente é apenas visual — não possui input de arquivo nem lógica de upload.

### Abordagem

1. **Criar bucket de storage** via migração SQL — bucket `company-assets` (público) com política RLS para usuários autenticados fazerem upload/leitura.

2. **Implementar upload no `InternalSettings.tsx`**:
   - Adicionar `<input type="file" ref={...} accept="image/*" hidden />` vinculado ao botão "Alterar Logo"
   - No `onChange`, fazer upload para `company-assets/logo.{ext}` via `supabase.storage`
   - Exibir preview da imagem carregada no lugar do ícone `Building2`
   - Persistir a URL pública do logo (pode ser fixa: sempre `company-assets/logo.*`)

3. **Carregar logo existente** ao montar o componente — buscar se já existe arquivo no bucket e exibir como preview.

### Arquivos a alterar
- **Nova migração SQL** — criar bucket `company-assets` + políticas RLS
- **`src/pages/internal/InternalSettings.tsx`** — adicionar ref para input file, handler de upload, estado para preview/URL do logo

