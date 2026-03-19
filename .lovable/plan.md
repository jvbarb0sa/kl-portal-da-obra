

## Elevar a experiencia de criacao de empresas e onboarding ao nivel Apple

Dois fluxos distintos para melhorar: (A) criacao de empresa/cliente e (B) onboarding pos-login.

---

### A. Criacao de Empresa — Wizard multi-step imersivo

**Atual**: dialog simples com 5 campos empilhados. Generico, sem personalidade.

**Novo**: substituir o `CreateClientDialog` por um wizard fullscreen (ou sheet lateral) com 3 steps animados:

1. **Identidade** — Nome da empresa + CNPJ com mascara automatica. Grande icone animado de Building2. Campo CNPJ com formatacao em tempo real (XX.XXX.XXX/XXXX-XX).
2. **Contato** — Nome do contato principal, email, telefone com mascara (XX) XXXXX-XXXX. Validacao inline com icones de check verde.
3. **Confirmacao** — Card de resumo visual com todos os dados preenchidos, efeito de "sucesso" com confetti/checkmark animado ao confirmar.

**Detalhes tecnicos**:
- `src/components/CreateClientDialog.tsx` — reescrever como wizard multi-step com animacoes de transicao (slide horizontal, fade)
- Mascaras de CNPJ e telefone com formatacao automatica no onChange
- Progress bar animada no topo (3 dots, estilo Apple)
- Transicoes com `transition-all duration-300` entre steps
- Botao "Proximo" desabilitado ate campos obrigatorios preenchidos (validacao reativa)
- Step final com animacao de sucesso (checkmark circular que escala de 0 a 1)
- Manter a mesma API publica (props open/onOpenChange/onCreated)

---

### B. Onboarding — Experiencia premium unificada

**Atual**: 2 steps basicos (perfil + vinculos). Dados de empresa hardcoded. Animacoes simples de translate.

**Novo**: elevar para 3 steps com microinteracoes e polish visual:

1. **Boas-vindas** — Tela hero com saudacao personalizada usando `profile.full_name` do banco. Animacao de entrada com scale + fade. Sem inputs, so contexto e CTA.
2. **Complete seu Perfil** — Avatar com drag-and-drop (ou click), nome e cargo. Avatar preview com borda animada de "upload completo". Campos pre-preenchidos com dados do `profile` se ja existirem.
3. **Confirme seus Vinculos** — Empresa e projetos com dados reais do banco (nao hardcoded). Cards visuais com icones, progress bars para cada projeto. Botao final "Comecar" com animacao de confetti.

**Detalhes tecnicos — arquivos afetados**:

- `src/components/InternalOnboarding.tsx` — reescrever com 3 steps, dados do banco via `useAuth().profile`, animacoes de entrada por step (staggered fade-in dos cards), remover `companyData` hardcoded
- `src/components/ClientOnboarding.tsx` — mesmo tratamento, remover `companyData` hardcoded, usar dados reais
- Ambos: pre-preencher nome/cargo se `profile.full_name` ja existir; salvar nome/cargo no profile via `supabase.from('profiles').update(...)` ao concluir
- Animacoes: usar `@keyframes` no CSS para scale-in do icone hero, staggered fade para lista de projetos, pulse no botao final
- Step indicators: pill animada que desliza (nao apenas muda cor)

---

### Arquivos a criar/editar

| Arquivo | Acao |
|---|---|
| `src/components/CreateClientDialog.tsx` | Reescrever como wizard 3-step com mascaras e animacoes |
| `src/components/InternalOnboarding.tsx` | Reescrever com 3 steps, dados reais, animacoes premium |
| `src/components/ClientOnboarding.tsx` | Mesmo tratamento do Internal |
| `src/index.css` | Adicionar keyframes para animacoes (scale-in, stagger-fade, success-pulse) |

Nenhuma mudanca de banco de dados necessaria.

