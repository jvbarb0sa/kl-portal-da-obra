## Objetivo

1. Adotar o novo logo **KLIA HUB** (versões preto e branco enviadas) em substituição ao logo **KL Engenharia** em todas as telas.
2. Trocar a cor de fundo azul-marinho do **login** (painel esquerdo) e da **sidebar** (cliente e interno) para **#020202**.

## Passos

### 1. Adicionar os novos assets
- Copiar `user-uploads://LOGO-KLIA-PRETO.svg` → `src/assets/logo-klia-dark.svg`
- Copiar `user-uploads://LOGO-KLIA-WHITE.svg` → `src/assets/logo-klia-white.svg`
- Manter os arquivos antigos (`logo-dark.svg`, `logo-white.svg`, `icon-kl.svg`) por enquanto sem referências, para evitar quebra em qualquer import esquecido (remoção opcional ao final).

### 2. Substituir importações em todas as telas que usam o logo
Arquivos identificados que importam `logo-dark`, `logo-white` ou `icon-kl`:
- `src/pages/Login.tsx`
- `src/pages/Index.tsx`
- `src/pages/Activate.tsx`
- `src/pages/Install.tsx`
- `src/pages/ResetPassword.tsx`
- `src/components/InternalOnboarding.tsx`
- `src/layouts/InternalLayout.tsx` (sidebar interno)
- `src/layouts/ClientLayout.tsx` (sidebar cliente)

Em cada um:
- Trocar o import para `logo-klia-dark.svg` (sobre fundos claros) ou `logo-klia-white.svg` (sobre fundos escuros / sidebar / painel do login).
- Manter o texto "Hub da Obra" ao lado do logo onde já existe (login), pois faz parte da assinatura visual.
- Ajustar `height/width` do `<img>` para o novo aspect-ratio (1151×202) preservando alinhamento; usar `h-8` ou `h-10` conforme o contexto atual.

### 3. Trocar o fundo para #020202
- **Login** (`src/pages/Login.tsx`): o painel esquerdo hoje usa um azul-marinho (`bg-[#0A1F44]` / gradient). Substituir por `bg-[#020202]` puro, removendo o gradiente decorativo (alinhado ao Anti-AI UI: sem gradientes gratuitos).
- **Sidebar Interno** (`src/layouts/InternalLayout.tsx`): trocar o background da `<aside>` para `bg-[#020202]`. Revisar contraste de hover/active dos itens de navegação para continuar legíveis (texto branco/cinza).
- **Sidebar Cliente** (`src/layouts/ClientLayout.tsx`): mesma troca para `bg-[#020202]`. Manter ordem/hierarquia do shell baseline travado — sem alterar estrutura, só cor.
- Não alterar bordas, divisores ou tipografia além do necessário para manter contraste WCAG AA.

### 4. Verificação
- Rodar testes (`vitest`) para garantir que o anti-regression do shell (`src/test/client-shell.test.ts`) e demais testes continuam passando.
- Conferir visualmente login, sidebar cliente e sidebar interno no preview.

## O que NÃO será alterado
- Estrutura de navegação, rotas, layout de painéis.
- Paleta semântica em `index.css` / `tailwind.config.ts` (a troca é localizada nas superfícies pedidas — sidebar e painel do login — para não impactar o resto do app).
- Logo de qualquer e-mail transacional / PDF (não foi pedido).
