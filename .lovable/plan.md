

## Corrigir cor do feedback "não encontrado" no Login

### Problema
O feedback `not_found` usa `bg-muted border-border text-muted-foreground` — mesma paleta cinza dos inputs, fazendo parecer parte do formulário em vez de um aviso.

### Solução
Trocar para uma paleta que comunique "informação neutra mas distinta" — usar tons de **slate/indigo suave** que se diferenciam tanto dos inputs quanto dos avisos de erro:

**`src/pages/Login.tsx`** (linha 104):
- De: `bg-muted border-border text-muted-foreground`
- Para: `bg-slate-50 border-slate-200 text-slate-700`

Isso dá ao "não encontrado" uma identidade visual própria — neutro mas claramente um feedback, não um campo de formulário. Combina com o tom informativo (não é erro grave, é apenas "não achamos").

Também trocar o ícone de `Mail` para `Search` ou `UserRoundX` para reforçar semanticamente que é uma busca sem resultado, não um e-mail.

