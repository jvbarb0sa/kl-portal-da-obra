

## Plano: Card de projeto do cliente — com personalidade

O card atual está correto mas sem vida. Dados certos, hierarquia ok, mas falta **presença**. Precisa sentir que é um objeto real, não um `div` com texto.

### O que muda

**1. Barra lateral de status com cor**
Uma barra vertical de 3px na borda esquerda do card, colorida pelo status do projeto (verde/ativo, amarelo/esfriando, vermelho/risco). Isso dá identidade ao card sem decoração — é informação visual imediata.

**2. Progresso como número grande, não como barra genérica**
A barra de 1px com "0%" ao lado é fraca. Trocar por: o número de progresso grande (28px, bold, tabular-nums) no canto superior direito do card, com a barra abaixo dele mais grossa (3px) usando a cor do status. O número domina, a barra suporta.

**3. Layout split — nome à esquerda, progresso à direita**
```text
┌──┬────────────────────────────────────┐
│  │ Ed. Lotus Tower              32%  │  ← título bold + número grande
│▐ │ Lotus Construções SPE              │
│▐ │                                    │
│▐ │ Ativo · Fundações                  │
│  │                                    │
│  │ 04 ago 2026 · Asa Norte, BSB      │  ← prazo + local compacto
└──┴────────────────────────────────────┘
```

**4. Metadata em linha única**
Prazo e endereço na mesma linha, separados por `·`. Compacto, denso, operacional. Endereço truncado se necessário.

**5. Hover com intenção**
`hover:border-foreground/30` + `hover:shadow-card-hover` (já existe no design system). O card "levanta" sutilmente — indica que é clicável.

### O que NÃO muda
- Card inteiro continua sendo `<Link>`
- StatusBadge continua igual
- Sem animações de entrada
- Sem ícones decorativos

### Arquivo
- `src/pages/client/ClientProjects.tsx`

