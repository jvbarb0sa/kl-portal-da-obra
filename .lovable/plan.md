

## Melhorar o painel CGU no dialog de Editar Empresa

O painel atual usa 4 cards lado a lado que ficam apertados dentro do dialog (que agora é `max-w-lg`). Vamos redesenhar para um layout mais limpo e vertical.

### Mudanças no `src/components/CguPanel.tsx`

1. **Badge de validação cruzada** — manter, mas com padding e tipografia refinados

2. **Cards de resumo** — trocar o grid 4 colunas por uma lista vertical compacta com ícone + texto + valor na mesma linha (estilo lista de status):
   - Cada item: ícone à esquerda, label no meio, valor/badge à direita
   - Cores mantidas (verde para sem sanções, amber para sanções, etc.)
   - Click para expandir detalhes abaixo do item (accordion-style)

3. **Layout proposto:**
   ```text
   ┌─────────────────────────────────────────┐
   │ ⓘ Dados apenas da BrasilAPI (CGU ind.)  │  <- badge validação
   ├─────────────────────────────────────────┤
   │ 🏢 Dados cadastrais    LOTUS CONST... ▾ │  <- row clicável
   │ ✅ Sanções                    0 (ok)  ▾ │
   │ 📄 Contratos federais           0     ▾ │
   │ ⚖️ Licitações                    0     ▾ │
   └─────────────────────────────────────────┘
   ```

4. **Seções expandidas** — permanecem abaixo de cada item quando clicado, com animação suave

5. **Rodapé** — texto de fontes mantido

### Detalhes técnicos

- Arquivo unico: `src/components/CguPanel.tsx`
- Substituir o `grid grid-cols-4` por uma `div` com items empilhados verticalmente, cada um com `flex items-center justify-between`
- Usar `border-b` entre items em vez de cards separados
- Manter toda a logica de expand/collapse e dados existente
- Border-radius `rounded-[6px]` seguindo o novo padrão global

