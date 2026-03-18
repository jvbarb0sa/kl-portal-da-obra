

## Plano: Melhorar UI e alinhamento do header da sidebar

Comparando o estado atual com a referencia, os problemas sao:
- Logo muito pequena e apertada no header
- Texto "Portal do Cliente" quebrado em duas linhas por falta de espaco
- Alinhamento vertical entre logo, separador e texto inconsistente
- Header com altura insuficiente (`h-14`)

### Alteracoes

**`src/layouts/ClientLayout.tsx`**
- Aumentar sidebar width de `w-[240px]` para `w-[280px]` para dar mais espaco ao header
- Aumentar header height de `h-14` para `h-20`
- Logo: manter `h-10` mas garantir que nao encolhe (`flex-shrink-0`)
- Separador `|`: aumentar tamanho para `text-lg`, cor `text-border`
- Texto "Portal do Cliente": aumentar para `text-sm font-medium`, em uma unica linha com `whitespace-nowrap`
- Melhorar padding horizontal do header para `px-6`

**`src/layouts/InternalLayout.tsx`**
- Aplicar as mesmas melhorias de consistencia no header da sidebar interna

