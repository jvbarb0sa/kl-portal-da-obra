

# Remover TODAS as texturas/barras de fundo restantes

## Arquivos e o que sera removido

1. **`src/components/PageHero.tsx`** (linhas 36-47) — remover o div "Geometric pattern overlay" com radial-gradients e linear-gradient diagonal

2. **`src/components/client-dashboard/DashboardHero.tsx`** (linhas 129-140) — remover o div "Geometric pattern overlay" com o mesmo padrao

3. **`src/components/client-dashboard/DashboardQuickAccess.tsx`** (linhas 98-105) — remover o div "Diagonal stripe texture" dentro dos botoes de acesso rapido

Os fundos ficam lisos e limpos, sem nenhuma textura listrada ou padrao geometrico.

