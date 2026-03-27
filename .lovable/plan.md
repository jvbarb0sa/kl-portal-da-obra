

# Migrar de Lucide React para Phosphor Icons

## Escopo

77 arquivos importam de `lucide-react` (19 UI primitivos + 58 componentes/páginas). A migração substitui **todas** as importações e referências por equivalentes do `@phosphor-icons/react`.

## Diferenças de API

```text
Lucide                          Phosphor
─────────────────────────────   ─────────────────────────────
import { Camera } from         import { Camera } from
  'lucide-react'                  '@phosphor-icons/react'

<Camera size={24}               <Camera size={24}
  strokeWidth={2} />              weight="regular" />

Props: size, color,             Props: size, color,
  strokeWidth                     weight (thin|light|regular|
                                         bold|fill|duotone)
```

Phosphor usa `weight` em vez de `strokeWidth`. O peso padrão `"regular"` equivale ao Lucide padrão.

## Estratégia

### 1. Instalar Phosphor e definir peso global
- `npm install @phosphor-icons/react`
- Criar `src/lib/iconDefaults.ts` com contexto de peso padrão `"regular"` (podemos mudar globalmente para `"light"` depois para visual mais premium)

### 2. Mapeamento de nomes (exemplos das divergências)
| Lucide | Phosphor |
|--------|----------|
| `ChevronDown` | `CaretDown` |
| `ChevronRight` | `CaretRight` |
| `ChevronLeft` | `CaretLeft` |
| `ChevronUp` | `CaretUp` |
| `MoreHorizontal` | `DotsThreeOutline` |
| `MoreVertical` | `DotsThreeVertical` |
| `FileText` | `FileText` |
| `Loader2` | `SpinnerGap` (com animação) |
| `Pencil` | `PencilSimple` |
| `Trash2` | `Trash` |
| `ArrowRight` | `ArrowRight` |
| `FolderKanban` | `Kanban` |
| `Building2` | `Buildings` |
| `ShieldCheck` | `ShieldCheck` |
| `EyeOff` | `EyeSlash` |
| `CheckCircle2` | `CheckCircle` |
| `AlertTriangle` | `Warning` |
| `PanelLeft` | `SidebarSimple` |
| `GripVertical` | `DotsSixVertical` |
| `Dot` | `Circle` (weight fill, tiny) |
| `Layers` | `Stack` |
| `RefreshCw` | `ArrowsClockwise` |
| `ArrowLeftRight` | `ArrowsLeftRight` |
| `Settings2` | `GearSix` |
| `MessageSquare` | `ChatSquare` / `ChatTeardrop` |
| `DollarSign` | `CurrencyDollar` |
| `HardHat` | `HardHat` (existe) |
| `Hash` | `Hash` |
| (muitos nomes idênticos) | |

### 3. Arquivos modificados

**Grupo A — UI Primitivos (19 arquivos)**
`accordion`, `breadcrumb`, `calendar`, `carousel`, `checkbox`, `command`, `context-menu`, `dialog`, `dropdown-menu`, `input-otp`, `menubar`, `navigation-menu`, `pagination`, `radio-group`, `resizable`, `select`, `sheet`, `sidebar`, `toast`

**Grupo B — Componentes do app (56 arquivos)**
Todos os componentes em `src/components/` e `src/pages/` que importam de lucide-react.

### 4. Ordem de execução
1. Instalar `@phosphor-icons/react`
2. Migrar os 19 arquivos UI (shadcn primitivos)
3. Migrar os 58 componentes/páginas em lotes
4. Remover `lucide-react` do package.json
5. Verificar build sem erros

### 5. Peso visual recomendado
Para um visual mais premium (inspiração SF Symbols), usar `weight="light"` nos ícones de UI e `weight="regular"` nos ícones de ação/botão. Isso dá um contraste sutil que transmite refinamento.

## Resultado
Toda a aplicação passa a usar Phosphor Icons com visual consistente e premium, com a opção de alternar entre 6 pesos visuais globalmente.

