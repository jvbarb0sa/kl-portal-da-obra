

# Substituir linhas gradiente Navy→Laranja por Laranja sólido + melhorar legibilidade

## O que muda

### 1. Trocar faixa gradiente por laranja sólido
Em 3 componentes, a faixa superior `h-[1.5px]` usa `linear-gradient(90deg, #0f1f3d, #e8472a)`. Será substituída por **laranja sólido `#e8472a`**.

**Arquivos:**
- `src/components/PageHero.tsx` (linha 104) — variante default
- `src/components/dashboard/InternalDashboardHero.tsx` (linha 51)
- `src/components/client-dashboard/DashboardProjectSpotlight.tsx` (linha 162) — apenas a faixa do header (as barras de progresso mantêm o gradiente, pois são dados visuais)

### 2. Melhorar legibilidade no DashboardHero (laranja)
Na imagem enviada, o subtítulo e a data têm contraste fraco sobre o fundo laranja.

**`src/components/client-dashboard/DashboardHero.tsx`:**
- Subtítulo: `rgba(255,255,255,0.78)` → `rgba(255,255,255,0.90)` (mais legível)
- Data: `rgba(255,255,255,0.55)` → `rgba(255,255,255,0.70)`
- Labels dos KPIs ("OBRAS", "PROGRESSO", "RESTANTES"): `rgba(255,255,255,0.55)` → `rgba(255,255,255,0.70)`

**`src/components/PageHero.tsx` (variante orange):**
- Subtítulo: `rgba(255,255,255,0.65)` → `rgba(255,255,255,0.85)`

**`src/components/dashboard/InternalDashboardHero.tsx`:**
- Nenhuma mudança de legibilidade (usa fundo branco com texto escuro)

### 3. Atualizar fontWeight de 700/800 para 600
Os heroes ainda tinham `fontWeight: 700` e `800` inline (não eram classes Tailwind, então escaparam da substituição anterior). Serão corrigidos para `600`.

## Resultado
- Headers com faixa laranja sólida, sem o navy escuro
- Texto sobre fundo laranja mais legível com contraste melhorado
- Consistência tipográfica com semi-bold em todo o projeto

