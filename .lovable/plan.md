

## Refinar o Wizard de Nova Parcela — menos genérico, mais produto

### Diagnóstico
O wizard tem cara de template: step indicator circular com linhas, cards de template com ícones em caixas cinzas, espaçamento uniforme demais. Funciona mas não tem personalidade.

### Mudanças

**1. Step indicator → texto simples com barra de progresso**
Trocar os círculos numerados por uma barra fina de progresso no topo + label do passo atual como título. Mais limpo, menos "wizard genérico".

```text
Antes:  (1)──(2)──(3)──(4)
Depois: ████████░░░░░░░░░░░░  Passo 1 de 4
```

**2. Template cards → lista compacta com radio visual**
Em vez de 4 cards com ícones em caixas cinza (que é o padrão AI), usar uma lista vertical com radio buttons estilizados, descrição ao lado, e highlight na seleção. Mais decisivo, menos decorativo.

**3. Cobertura contratual → mover para o step de Valores**
No step de Template o usuário só precisa escolher o tipo. A barra de cobertura é contexto financeiro que faz mais sentido junto do campo de valor.

**4. Footer → simplificar posição do Cancelar**
Cancelar como texto link à esquerda (sem borda), Voltar como ghost, ação principal à direita. Menos botões competindo visualmente.

**5. Step de Regras → toggle switches em vez de checkbox cards**
As regras de bloqueio com checkbox + card com borda colorida é verboso. Usar Switch com label inline, mais compacto.

### Arquivo

| Arquivo | Ação |
|---|---|
| `src/components/financial/NewInstallmentWizard.tsx` | Reescrever UI dos 4 steps mantendo toda a lógica |

### Estrutura final

```text
DialogContent
├── Progress bar (h-1, colored fill based on step)
├── Step content
│   ├── template: título + lista vertical radio-style (4 opções)
│   ├── details: campos + cobertura contratual (movida daqui)
│   ├── rules: 2x Switch inline (produção / entrega)
│   └── review: summary card (sem mudanças estruturais)
└── Footer
    ├── Left: "Cancelar" (text link) | "← Voltar" (ghost)
    └── Right: "Próximo →" | "Criar parcela"
```

