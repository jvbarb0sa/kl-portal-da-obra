

# Compliance & Auditoria — Nova aba no Perfil/Configurações

## Contexto
A tabela `audit_logs` já existe no banco com campos: `action`, `table_name`, `record_id`, `user_id`, `old_value`, `new_value`, `created_at`. A página de Configurações (`/internal/settings`) hoje redireciona para `/internal/profile`, que tem 3 abas: Minha Conta, Preferências, Segurança.

## Sobre acesso restrito
Recomendo manter visível para **todos os usuários internos** (role `internal`), já que a página já está protegida pelo layout interno. Restringir apenas a João e Lucas exigiria hardcodar IDs ou criar um role "admin" separado — complexidade desnecessária neste momento. Se no futuro quiser restringir, basta adicionar um role `admin` ao enum `app_role`.

## Mudanças

### 1. Nova aba "Compliance" no InternalProfile
- Adicionar `'compliance'` ao tipo do `activeTab`
- Nova tab com ícone `Shield` e label "Compliance & Auditoria"
- Badge "Admin" ao lado do label (visual, como na referência)
- Renderizar o componente `AuditTab` quando ativo

### 2. Criar `src/components/compliance/AuditTab.tsx`
Componente principal seguindo o layout da referência:

**Hero com 4 cards de métricas:**
- Total de registros
- Criações (verde)
- Atualizações (laranja)  
- Exclusões (vermelho)
- Números com `font-mono-data` + animação countUp

**Barra de filtros:**
- Tabs: Todos | Criação | Atualização | Exclusão
- Select: "Todas as tabelas" (dropdown com tabelas únicas dos logs)
- Select: período (7 dias, 30 dias, 90 dias, todos)
- Counter: "X registros"

**Timeline de eventos:**
- Agrupados por data (separador com data formatada + contagem)
- Cada entry: ícone colorido por ação + badge de ação + nome da tabela + `#record_id` truncado + nome do usuário + horário
- Chevron para expandir e ver diff (old_value vs new_value) em JSON formatado
- Cores: criação=verde, atualização=laranja, exclusão=vermelho

**Exportar CSV:**
- Botão no canto superior para exportar os logs filtrados

### 3. Criar `src/hooks/useAuditLogs.ts`
- Query ao Supabase: `audit_logs` com join em `profiles` para nome do usuário
- Filtros por ação, tabela e período
- Paginação ou limit generoso (últimos 500)
- Contadores por tipo de ação para os cards

### 4. Detalhes visuais (seguindo design system)
- Cards com `bg-card border border-border rounded-[6px]`
- Sem shadows — profundidade via cor (Black Haze)
- Entries com hover sutil, border-radius 6px
- Badge de ação com cores no estilo `bg-orange-500/10 text-orange-600`
- Timestamps em `font-mono-data text-xs`
- Dots coloridos à esquerda da timeline (como na referência)

### 5. RLS — verificar política existente
- Confirmar que `audit_logs` tem RLS restringindo leitura a usuários internos
- Se não existir, criar política com `has_role(auth.uid(), 'internal')`

## Resultado
```text
┌──────────────────────────────────────────────────┐
│  Minha conta  │  Preferências  │  Segurança  │  Compliance & Auditoria [Admin]  │
├──────────────────────────────────────────────────┤
│  [192 Total]  [16 Criações]  [157 Atualizações]  [19 Exclusões]                │
│                                                                                  │
│  ▼ Todos  Criação  Atualização  Exclusão  │ Todas tabelas ▾ │ 30 dias ▾ │       │
│                                                                                  │
│  ○ 07 ABR 2026 ──────────────────────────────── 11                              │
│  ● [Atualização] Clientes #2117...  João Victor  12:56:10  ▾                    │
│  ● [Criação]     Transações #e339... João Victor  12:34:19  ▾                   │
│  ...                                                                             │
└──────────────────────────────────────────────────┘
```

