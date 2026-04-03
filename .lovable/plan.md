

## Melhorar tabs ativas na página de Perfil

### Problema
As tabs "Minha conta", "Preferências" e "Segurança" usam apenas `text-primary` + `border-b-primary` no estado ativo — ficando só com a cor laranja e um underline simples. Falta destaque visual e não segue os padrões premium do sistema (micro-interações, elevação, fundos sutis).

### Solução
Substituir o estilo flat por um tratamento de tab ativa mais rico e consistente com o design system:

**Estado ativo:**
- Fundo sutil com `bg-primary/8` (coral translúcido a 8%) em rounded pill
- Texto `text-primary` com `font-semibold`
- Ícone com fundo circular sutil `bg-primary/12` para destaque
- Border-bottom de 2px em `primary` mantido como âncora visual
- Transição suave `transition-all duration-200`

**Estado inativo:**
- `text-muted-foreground` sem fundo
- Hover com `bg-muted/50` para feedback tátil
- `border-b-transparent`

**Micro-interação:**
- `active:scale-[0.985]` no press (padrão do sistema)

### Arquivos alterados
1. **`src/pages/client/ClientProfile.tsx`** (linhas 83-99) — Atualizar classes do tab button
2. **`src/pages/internal/InternalProfile.tsx`** (linhas 112-129) — Mesma atualização

### Implementação
Ambos os arquivos usam o mesmo padrão de tab. A mudança é apenas nas classes CSS do `<button>` dentro do `.map(tab =>`:

```tsx
<button
  key={tab.key}
  onClick={() => setActiveTab(tab.key)}
  className={`flex items-center gap-2 px-4 py-2.5 text-sm -mb-px border-b-2 rounded-t-lg
    transition-all duration-200 cursor-pointer active:scale-[0.985] ${
    activeTab === tab.key
      ? 'font-semibold text-primary border-b-primary bg-primary/8'
      : 'font-medium text-muted-foreground border-b-transparent hover:bg-muted/50 hover:text-foreground'
  }`}
>
  <div className={`p-1 rounded-md transition-colors ${
    activeTab === tab.key ? 'bg-primary/12' : ''
  }`}>
    <tab.icon className="h-4 w-4" />
  </div>
  {tab.label}
</button>
```

