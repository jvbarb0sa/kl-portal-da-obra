

# Redesign Premium da Tela de Login — Nível Produto

## O que muda

Reescrever a tela de login (`src/pages/Login.tsx`) com foco em:
- Remover signup público (acesso é por convite)
- Copy intencional e contextual
- Mensagens de erro inteligentes e específicas
- Animações staggered de entrada (fade + slide up)
- Micro-interações nos inputs e botão
- Espaçamento respirado e hierarquia clara
- Texto contextual abaixo do toggle (muda com portal selecionado)
- Rodapé com "Desenvolvido por FCS-STUDIO"

## Mudanças no arquivo `src/pages/Login.tsx`

### Remover completamente
- Estado `isSignUp` e toda lógica de signup
- Botão "Criar conta" / "Não tem conta?"
- Import `UserPlus`

### Header mobile (topo)
- Logo + "KL Engenharia" + "Hub da Obra"
- Abaixo: microcopy "Acesso exclusivo para clientes convidados" em `text-muted-foreground/60`

### Headline
- "Acessar sua obra" (em vez de "Entrar")
- Subtexto: "Acompanhe o andamento, documentos e atualizações"

### Toggle — texto contextual
- Abaixo do toggle, texto muda:
  - Cliente: "Acompanhe sua obra"
  - Equipe Interna: "Acesso administrativo"
- Texto pequeno, `text-muted-foreground/60`, transição suave

### Inputs
- Aumentar altura para `h-12`
- Transição de foco: `focus:scale-[1.01]` + ring suave

### Mensagens de erro inteligentes
- `Invalid login credentials` → "Este acesso não foi encontrado. Verifique se você recebeu o convite por e-mail."
- `Email not confirmed` → "Seu acesso ainda não foi ativado. Verifique seu e-mail para concluir."
- Portal mismatch → "Este acesso pertence ao Portal do Cliente. Vamos te redirecionar." (com auto-switch)

### Botão
- Adicionar `active:scale-[0.98]` para micro-interação de tap
- Manter full-width com arrow

### Bloco inferior (substituir signup)
- "Acesso liberado pela equipe da obra" — `text-muted-foreground/50`
- "Problemas para acessar?" + botão "Recuperar acesso" (chama `handleForgotPassword`)
- Texto discreto final: "Se você não recebeu o acesso, entre em contato com a equipe responsável pela obra."

### Rodapé
- "Desenvolvido por FCS-STUDIO" — `fixed bottom-3 right-4 text-[10px] text-muted-foreground/40`

### Animações de entrada
- Cada seção com staggered delay usando inline `style={{ animation }}`:
  - Logo: 0s
  - Headline: 0.1s
  - Toggle: 0.2s
  - Form: 0.3s
  - Footer: 0.4s
- Animação: `stagger-fade 0.5s ease-out Xs both` (reutilizando keyframe existente ou fade-in)

### Desktop (painel esquerdo)
- Sem mudanças estruturais — apenas atualizar copy do headline para "Centro de controle da sua obra" (já está) e subtexto

## Escopo
- 1 arquivo: `src/pages/Login.tsx`
- Remove `isSignUp` state e toda lógica de signup
- Nenhuma mudança em componentes UI, cores ou tipografia do design system

