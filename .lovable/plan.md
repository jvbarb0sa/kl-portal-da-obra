

# Ajustar banner KLia no AddDocumentDialog

## Alterações no `src/components/AddDocumentDialog.tsx` (linhas 158-181)

1. **Fundo do card**: trocar gradiente rosa/lilás por fundo laranja KL (`#e8472a` com opacidade leve, tipo `rgba(232,71,42,0.08)`) e borda laranja sutil
2. **Textos rosa → branco**: o ícone quadrado já tem gradiente pink/purple — manter mas o texto "KLia" fica com cor escura normal (não era rosa). A referência "rosa" é o fundo — resolver com o fundo laranja
3. **Renomear "KL /A" → "KLia"** em todos os textos do banner (título, alt texts)
4. **Quebrar subtítulo** em duas linhas:
   ```
   Gere documentos automaticamente
   com inteligência artificial
   ```
   Usar `<br />` ou dois `<p>` tags
5. **Botão**: manter gradiente pink→purple (visual premium) com ícone estrela e texto "Criar documento"

### Resultado visual esperado
- Card com fundo laranja suave, borda laranja
- Título: "Crie documentos com o **KLia**"
- Subtítulo quebrado em 2 linhas
- Ícone e botão mantêm estilo gradiente

