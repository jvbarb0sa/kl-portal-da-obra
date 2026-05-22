# KL Portal da Obra

Portal React/Vite para gestao interna de obras e acompanhamento do cliente.

## Requisitos

- Node.js 24
- npm

## Setup local

```bash
npm ci
cp .env.example .env
npm run dev
```

Preencha `.env` com as variaveis do projeto Supabase:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Credenciais de teste E2E sao opcionais. Sem elas, os fluxos autenticados do Playwright sao pulados:

```bash
E2E_INTERNAL_EMAIL=
E2E_INTERNAL_PASSWORD=
```

## Scripts

```bash
npm run lint
npm run test
npm run build
npm run test:e2e
```

## CI

O workflow `.github/workflows/ci.yml` roda lint, testes unitarios e build em pushes e pull requests.

Para habilitar o Playwright no CI, configure estes secrets no GitHub:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `E2E_INTERNAL_EMAIL`
- `E2E_INTERNAL_PASSWORD`

Os dois secrets E2E habilitam os fluxos autenticados; sem eles, apenas os fluxos publicos de login rodam.

## Supabase

O app usa Supabase Auth, Database, Realtime, Storage e Edge Functions. Ao criar novas tabelas no schema `public`, inclua grants explicitos para a Data API e mantenha RLS habilitado com policies alinhadas ao modelo de acesso.
