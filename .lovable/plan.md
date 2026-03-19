

## Mudar feedback "não encontrado" para vermelho suave

**`src/pages/Login.tsx`** — alterar a configuração de cor do `not_found` de slate para um tom de vermelho bem suave, harmonizando com o padrão já usado nos outros avisos de erro:

- De: `bg-slate-50 border-slate-200 text-slate-700`
- Para: `bg-red-50 border-red-200 text-red-700`

Isso mantém a consistência com os outros estados de erro (revoked, wrong_password) mas com tom suave, e diferencia claramente dos inputs do formulário.

