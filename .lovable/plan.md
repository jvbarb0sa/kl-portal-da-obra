

## Redesign Premium do ClientTour

### Visão
Elevar o tour guiado do cliente ao nível do InternalOnboarding — uma experiência imersiva, sofisticada e com hierarquia visual clara. Sair do "card flutuante genérico" para um modal de alta fidelidade com elementos visuais ricos.

### Mudanças em `src/components/ClientTour.tsx`

**1. Layout do card — mais generoso e refinado**
- Aumentar `max-w` de `420px` para `480px`
- Padding interno mais generoso (`px-10 pt-10 pb-8`)
- Barra de progresso mais espessa (`h-1`) com gradiente primário e cantos arredondados
- Backdrop mais profundo (`bg-black/60 backdrop-blur-md`)

**2. Ícone do step — hero visual com halo**
- Ícone maior (`h-14 w-14`) com container arredondado e gradiente sutil
- Ring/halo animado no ícone ativo para dar destaque
- Cores semânticas: primeiro step usa primary, último usa success, demais usam muted com borda

**3. Step counter refinado**
- Substituir `7 / 11` por uma label contextual: `Passo 7 de 11`
- Tipografia com `text-xs tracking-widest uppercase` para um look mais premium

**4. Tipografia do conteúdo**
- Título maior (`text-xl font-semibold`)
- Descrição com `text-sm leading-relaxed` e max-width para leitura confortável

**5. Navegação — dots + botões com mais presença**
- Dots com gap maior e tamanho mais generoso (`h-2 w-2`, ativo `w-6`)
- Botão "Anterior" com ícone `ArrowLeft` para simetria
- Botão primário com mais padding e presença visual
- Remover "Pular tour" como texto solto — integrar como botão ghost discreto na linha dos botões

**6. Step de boas-vindas (primeiro) — hero diferenciado**
- Ícone `Sparkles` com animação de pulse sutil via CSS
- Subtítulo de boas-vindas menor e mais elegante

**7. Step final — celebração**
- Ícone `Bell` com cor success
- Botão "Começar a usar" com ícone `CheckCircle2` para dar sensação de conclusão

**8. Transição entre steps**
- Manter transição rápida mas com `scale-95 → scale-100` além do fade, como no InternalOnboarding

### Resultado
O tour passa de um tooltip glorificado para uma experiência guiada premium, alinhada com a identidade KL Control System e no mesmo nível de sofisticação do onboarding interno.

