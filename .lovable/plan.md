## Diagnóstico

Dois bugs reais no `EventDetailPopover` da Agenda (`src/pages/internal/InternalAgenda.tsx`):

### 1. "Copiar link" não funciona
```ts
onCopyLink={(ev) => {
  navigator.clipboard.writeText(`${window.location.origin}/internal/agenda?event=${ev.id}`);
  toast({ title: 'Link copiado' });
}}
```
Dois problemas:
- **Clipboard falha silenciosa**: dentro do preview da Lovable (iframe cross-origin), `navigator.clipboard.writeText` rejeita a Promise. Sem `.then/.catch`, a rejeição some — daí "não aparece nada" (nem toast confiável, nem link no clipboard).
- **Link inútil**: mesmo se copiasse, `/internal/agenda?event=ID` é ignorado. Ninguém lê esse query param para abrir o popover do evento. Colar a URL em outra aba não destaca nada.

### 2. "Ir para origem" recarrega a página
```ts
window.location.href = target;
```
Faz full reload (perde estado, dispara nova hidratação de stores). Deveria usar `useNavigate()` do React Router.

## Correções

**Arquivo único:** `src/pages/internal/InternalAgenda.tsx`

1. **Copiar link robusto**
   - Wrap em `async` com `try/catch`.
   - Fallback: se `navigator.clipboard` falhar ou não existir, usar `document.execCommand('copy')` em `<textarea>` temporário (funciona no iframe).
   - Toast só dispara após sucesso real; em erro, toast destrutivo "Não foi possível copiar".
   - Fechar popover depois de copiar.

2. **Link que abre o evento**
   - Ler `?event=ID` no mount via `useSearchParams`.
   - Quando os eventos carregarem, se houver `event` param e match no `rawEvents`, abrir o `EventDetailPopover` ancorado no header (ou centralizar simples). Como o popover atual precisa de `anchor` HTMLElement, usar um anchor virtual (botão Hoje) ou aceitar `null` e renderizar centralizado quando não houver anchor (pequena adaptação no `EventDetailPopover.tsx` para aceitar fallback). 
   - Limpar o query param depois (`setSearchParams({})`) para não reabrir ao fechar.

3. **Ir para origem sem reload**
   - Trocar `window.location.href = target` por `navigate(target)` do React Router.

## Fora de escopo (próximo passo)
Recorrência, attendees, drag-and-drop, edição completa, sincronização externa, refino visual — só após você validar o fix dos dois bugs críticos.

## Arquivos tocados
- `src/pages/InternalAgenda.tsx` (lógica copy/navigate/deep-link)
- `src/components/agenda/EventDetailPopover.tsx` (aceitar `anchor: null` com fallback centralizado)
