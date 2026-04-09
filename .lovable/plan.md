

# Adicionar Profundidade com Cinzas no Chat

## Problema
A interface do chat está visualmente achatada — o painel de conversas, a área de mensagens e o header usam tons muito similares (`bg-background`, `bg-card`) sem contraste suficiente entre as camadas. Tudo se mistura.

## Solução
Criar hierarquia visual através de diferenciação de backgrounds usando a escala Black Haze, sem shadows.

## Mudanças

### 1. ConversationList (sidebar) — fundo mais escuro
**Arquivo:** `src/components/chat/ChatLayout.tsx` (ConversationListMock, linha ~196)
- Trocar `bg-card` por um tom mais escuro: `bg-black-haze-50 dark:bg-black-haze-950` — sutil diferença do fundo principal
- Search input: usar `bg-white dark:bg-black-haze-900` para contrastar com o fundo da sidebar
- Filter pills inativos: `bg-white/60 dark:bg-black-haze-800` para se destacar

### 2. ConversationItem — item ativo com mais destaque
**Arquivo:** `src/components/chat/ChatLayout.tsx` (ConvItem, linha ~294)
- Item ativo: `bg-white dark:bg-black-haze-900` — branco puro (light) ou escuro mais claro (dark) contra o fundo da sidebar
- Hover: `bg-white/50 dark:bg-black-haze-900/50`

### 3. Chat header — fundo card sólido
**Arquivo:** `src/components/chat/ChatLayout.tsx` (ChatAreaMock header, linha ~375)
- Usar `bg-card` sólido com `border-b border-border` — sem blur transparente que achata

### 4. Área de mensagens — fundo levemente diferente
**Arquivo:** `src/components/chat/ChatLayout.tsx` (ScrollArea, linha ~438)
- Manter `bg-background` (já é o tom mais claro/escuro)

### 5. ChatInfoPanel — fundo distinto
**Arquivo:** `src/components/chat/ChatLayout.tsx` (ChatInfoPanelMock, linha ~637)
- Usar `bg-black-haze-50 dark:bg-black-haze-950` para diferenciar do chat area

### 6. Aplicar as mesmas mudanças nos componentes reais
**Arquivos:** `src/components/chat/ConversationList.tsx`, `src/components/chat/ChatArea.tsx`
- Mesma lógica: sidebar com fundo mais denso, header sólido, contraste entre camadas

## Resultado
```text
┌─────────────┬──────────────────────┬──────────┐
│  Sidebar    │   Chat Area          │  Info    │
│  haze-50    │   background         │  haze-50 │
│  (denso)    │   (claro)            │  (denso) │
│             │                      │          │
│  items:     │   msgs sobre fundo   │          │
│  bg-white   │   mais claro         │          │
│  (ativo)    │                      │          │
└─────────────┴──────────────────────┴──────────┘
```

3 camadas de cinza sem shadow = profundidade real por cor.

