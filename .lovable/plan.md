

## Problema

O seletor de portal (Cliente / Equipe Interna) usa `bg-background` vs `bg-muted/50` — ambos são tons muito próximos de branco/cinza claro no tema light, tornando impossível distinguir qual está selecionado. A screenshot confirma: não há contraste visível.

## Solução

Refatorar o seletor de portal no `Login.tsx` para ter contraste forte e inequívoco:

### Mudanças no seletor (arquivo: `src/pages/Login.tsx`, linhas 148-173)

**Tab ativa**: fundo primary (laranja sunset), texto branco, shadow
```
bg-primary text-primary-foreground shadow-md
```

**Tab inativa**: fundo transparente, texto muted, hover sutil
```
text-muted-foreground hover:text-foreground hover:bg-muted/80
```

**Container**: manter `rounded-lg border border-border bg-muted/40 p-1` para o fundo neutro que contrasta com a tab laranja ativa.

Isso cria uma diferença visual imediata e óbvia — a tab selecionada fica laranja vibrante (a cor primária do sistema), enquanto a inativa fica cinza neutra. Zero ambiguidade.

### Escopo

- Apenas 1 arquivo alterado: `src/pages/Login.tsx`
- Apenas as classes CSS das 2 buttons do seletor
- Nenhuma mudança em cores do design system, tipografia ou estrutura

