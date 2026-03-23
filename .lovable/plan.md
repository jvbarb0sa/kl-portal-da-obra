

## Plano: Redesenhar o card de projeto do cliente

### O que está errado agora

1. **Gradient bar no topo** — decorativo, não comunica nada. Padrão de template.
2. **Separadores duplos** (`border-b` entre seções) — excesso de linhas criando "caixas dentro de caixas". Genérico.
3. **Labels uppercase com ícones inline** (`PREVISÃO`, `LOCAL`) — cara de dashboard SaaS. Labels que repetem o óbvio.
4. **Barra de progresso com gradient** — decoração. Gradiente não carrega significado.
5. **Texto "Aguardando início" / "X% concluído"** — redundante com a barra.
6. **"Etapa atual: X" em itálico** — formatação fraca, sem hierarquia.
7. **Footer com background diferente** — cria um "bloco" separado sem necessidade. "Ver detalhes →" é genérico.
8. **Animação staggered** — já discutido, cara de demo.
9. **`hover-lift`** — efeito hover de template.
10. **Grid simétrica 2 colunas para meta** — balanceamento artificial.

### O que o card deve comunicar (em ordem de prioridade)

1. **Nome da obra** — domina
2. **Status + etapa atual** — o que está acontecendo agora
3. **Progresso** — quanto falta
4. **Prazo** — quando termina
5. **Ação** — o card inteiro é clicável, não precisa de "Ver detalhes"

### Design proposto

```text
┌─────────────────────────────────┐
│ Ed. Lotus Tower                 │  ← 18px bold, domina
│ Lotus Construções SPE           │  ← 13px muted
│                                 │
│ Ativo  ·  Fundações             │  ← badge + etapa, mesma linha
│                                 │
│ ████████░░░░░░░░░░  32%         │  ← barra sólida, cor do status
│                                 │
│ Prazo: 04 ago 2026              │  ← inline, sem label decorativo
│ SAUN Q 5 A - Asa Norte, ...    │  ← endereço direto, sem label
└─────────────────────────────────┘
  card inteiro é link, cursor pointer
```

### Decisões

- **Card inteiro é clicável** — remover footer, remover "Ver detalhes", remover "Início: X"
- **Remover** gradient bar, separadores, labels uppercase, ícones inline, footer com bg
- **Remover** animação staggered e hover-lift
- **Status + etapa na mesma linha** — compacto, operacional
- **Barra de progresso** — cor sólida (navy), sem gradient, 4px de altura
- **Prazo e endereço** — texto direto, sem labels decorativos, hierarquia por tamanho/cor
- **Hover** — border sutil muda de cor, sem lift/shadow

### Arquivo
- `src/pages/client/ClientProjects.tsx`

