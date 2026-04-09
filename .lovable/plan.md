
Objetivo: padronizar toda a página de Configurações no border-radius global de 6px, removendo os outliers que hoje quebram o padrão visual.

Diagnóstico do que está fora do padrão
- A barra de abas no topo já está próxima do padrão; o problema principal está nas superfícies internas.
- `src/pages/internal/InternalProfile.tsx`
  - `SectionCard` está com `rounded-[14px]`, então Minha conta, Preferências e Segurança ficam mais arredondadas que o resto do sistema.
  - O preview da logo usa `rounded-lg` (8px), também fora do padrão.
- `src/components/compliance/AuditTab.tsx`
  - O hero ainda usa `style={{ borderRadius: 16 }}`.
  - Alguns micro-elementos usam `rounded-[4px]` e `rounded-[5px]`, criando inconsistência dentro da própria aba.
- `src/components/settings/IntegrationsTab.tsx`
  - Já está no padrão com `rounded-[6px]`, então a ideia é só manter.

Plano de implementação
1. Padronizar os cards-base da Settings page
- Trocar o `SectionCard` para `rounded-[6px]`.
- Com isso, corrigir de uma vez todas as seções das abas Minha conta, Preferências e Segurança.

2. Corrigir os outliers locais
- Ajustar o box da logo de `rounded-lg` para `rounded-[6px]`.
- Revisar os blocos visuais da página de Configurações para garantir que nenhum container continue com raio diferente.

3. Corrigir a aba Compliance dentro de Configurações
- Remover o `borderRadius: 16` inline do hero e aplicar `rounded-[6px]`.
- Uniformizar badges/segmented controls locais que estão em `4px/5px` para 6px, sem mudar layout nem hierarquia.

4. Fechamento visual
- Validar consistência entre todas as abas: Minha conta, Preferências, Segurança, Compliance & Auditoria e Integrações.
- Preservar apenas formas circulares funcionais quando fizer sentido visual, sem alterar a estrutura da página.

Resultado esperado
- Toda a página de Configurações passa a seguir o padrão global de 6px.
- Sai a sensação de “bordas diferentes” entre as abas.
- A tela fica alinhada com o design system e com o restante do produto.

Detalhes técnicos
- Arquivos a ajustar:
  - `src/pages/internal/InternalProfile.tsx`
  - `src/components/compliance/AuditTab.tsx`
- Não envolve backend nem lógica nova; é uma correção visual de UI.
