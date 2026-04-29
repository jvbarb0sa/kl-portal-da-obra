Vou aplicar sua análise como uma refatoração de IA/UX do Social Hub, priorizando estrutura e fluxo antes de detalhes visuais.

Plano de implementação:

1. Reorganizar a hierarquia da página
- Trocar o título longo por “Social Hub”.
- Manter a explicação no subtítulo, mais direta e curta.
- Separar melhor a lógica visual em: visão do momento, ação necessária agora, pipeline e biblioteca.
- Reduzir competição visual no topo.

2. Corrigir hierarquia de CTAs no header
- Manter “Novo criativo” como CTA primário, com ícone de criação mais explícito.
- Rebaixar Instagram e LinkedIn para chips/atalhos menores, sem o mesmo peso do CTA principal.
- Preservar acesso externo aos canais, mas com menor protagonismo.

3. Melhorar os cards de métricas
- Renomear “Aguardando aprovação” para “Em aprovação”.
- Adicionar contexto textual do tipo “sem comparação ainda”, “de X no fluxo” ou “sem dados anteriores”.
- Padronizar o tratamento visual dos cards para parecerem parte do mesmo sistema.
- Ajustar ícones/tons para usar a semântica já existente do design system.

4. Reposicionar e compactar “Ritmo da semana” e “Distribuição por canal”
- Transformar “Ritmo da semana” em uma seção/card de atenção com leitura mais objetiva.
- Melhorar “Distribuição por canal” com proporção real: barra dividida ou percentuais calculados.
- No estado vazio, evitar que a seção ocupe peso demais para mostrar apenas zeros.

5. Refatorar o Pipeline Kanban
- Trocar o grid comprimido de 6 colunas por scroll horizontal.
- Definir largura mínima por coluna em torno de 220–240px.
- Manter o fluxo linear da esquerda para a direita.
- Tornar “0 criativos no fluxo” mais proeminente.
- Ajustar os estados vazios: CTA claro apenas na coluna de entrada “Briefing”; demais colunas com vazio discreto.
- Realinhar cores/dots dos status aos tokens semânticos existentes.

6. Melhorar Biblioteca no estado vazio
- Quando não houver criativos, ocultar ou reduzir filtros que não têm função.
- Mostrar uma ação única e clara: “Criar primeiro briefing”.
- Manter busca/filtros completos apenas quando houver conteúdo.

7. Preservar regras do projeto
- Manter Dialogs, sem Drawers.
- Não usar sombras.
- Manter raio de 6px.
- Usar apenas `lucide-react`.
- Não alterar backend/banco nesta etapa.

Arquivo principal:
- `src/pages/internal/InternalSocialHub.tsx`

Resultado esperado:
- A primeira leitura responde “o que precisa da minha atenção agora?”.
- O CTA primário fica evidente.
- Métricas deixam de ser zeros soltos.
- O kanban fica utilizável quando houver conteúdo real.
- Estados vazios guiam o usuário sem oferecer caminhos confusos.