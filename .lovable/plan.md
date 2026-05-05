Vou corrigir o bug de camada do mapa no portal do cliente para que nenhum modal fique atrás do Leaflet.

Objetivo
- Garantir que o mapa nunca renderize por cima de:
  - preview de documento/contrato
  - modal de “Solicitar Chamada”
  - outros dialogs/alert dialogs da aplicação

O que vou implementar
1. Endurecer a contenção do Leaflet
- Revisar o CSS global do mapa em `src/index.css`.
- Ampliar o reset de z-index para todos os layers relevantes do Leaflet, não só panes e controls genéricos.
- Incluir seletores como `leaflet-map-pane`, `leaflet-tile-pane`, `leaflet-overlay-pane`, `leaflet-marker-pane`, `leaflet-popup-pane`, `leaflet-tooltip-pane`, `leaflet-control-container` e correlatos.
- Manter o mapa preso a um stacking context local com `position: relative` + `isolation: isolate` + camada base explícita.

2. Blindar os wrappers do mapa
- Ajustar o componente `src/components/ProjectLocationMap.tsx` para garantir que tanto o card do mapa quanto o nó onde o Leaflet monta tenham `relative`, `overflow-hidden` e `z-0` explícitos.
- Revisar também `src/components/ProjectMap.tsx` para deixar o comportamento consistente em outros pontos do produto.

3. Subir a camada dos modais de forma definitiva
- Elevar a hierarquia dos componentes base de modal em:
  - `src/components/ui/dialog.tsx`
  - `src/components/ui/alert-dialog.tsx`
- Trocar o layer atual (`z-50`) por um layer de modal mais alto e dedicado, para não depender de defaults do Leaflet nem de outros componentes third-party.
- Aplicar isso no overlay e no content, preservando o comportamento atual da UI.

4. Validar os fluxos afetados
- Conferir especificamente:
  - preview de contrato/documento em `DocumentList`
  - modal `ProjectCallDialog` em `ClientProjectDetail`
  - modal de chamadas em `ClientCalls`
- Confirmar que popups/tiles/controls do mapa não vazam mais para frente do dialog.

Arquivos que pretendo alterar
- `src/index.css`
- `src/components/ProjectLocationMap.tsx`
- `src/components/ProjectMap.tsx`
- `src/components/ui/dialog.tsx`
- `src/components/ui/alert-dialog.tsx`

Diagnóstico técnico
- Hoje já existe uma tentativa de contenção do Leaflet em `src/index.css`, mas ela está parcial.
- O portal de modal está usando `z-50`, enquanto o Leaflet historicamente trabalha com camadas internas mais altas e pode continuar “furando” a overlay dependendo do pane/control/popup ativo.
- O bug aparece no mesmo contexto de página (`ClientProjectDetail`), o que indica um problema estrutural de stacking order, não apenas um caso isolado do preview de contrato.

Resultado esperado
- Ao abrir preview de documento ou “Solicitar Chamada”, o fundo escurece e o modal fica 100% acima do mapa.
- Nenhum tile, marker, popup ou controle do Leaflet aparece sobre dialogs.
- A correção fica global e reaproveitável para qualquer tela com Leaflet + modal.

Se aprovar, eu implemento essa correção agora.