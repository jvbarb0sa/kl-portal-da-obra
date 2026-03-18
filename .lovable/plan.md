

## Plano: Conectar tema real com `next-themes`

O pacote `next-themes` já está instalado. O CSS já tem classe `.dark` definida. Falta apenas wrappar o app com `ThemeProvider` e usar `useTheme()` nas páginas de settings.

### Mudanças

| Arquivo | Ação |
|---------|------|
| `index.html` | Mudar `<html lang="pt-BR">` para `<html lang="pt-BR" suppressHydrationWarning>` (opcional, boa prática) |
| `src/App.tsx` | Envolver tudo com `ThemeProvider` do `next-themes` com `attribute="class"`, `defaultTheme="system"`, `enableSystem` |
| `src/pages/internal/InternalSettings.tsx` | Trocar `useState('system')` por `useTheme()` do `next-themes`. Usar `theme` e `setTheme` reais |
| `src/pages/client/ClientSettings.tsx` | Mesma mudança — usar `useTheme()` em vez de estado local |

### Detalhes

- `ThemeProvider` props: `attribute="class"` (para aplicar classe `.dark` no `<html>`), `defaultTheme="system"`, `enableSystem`, `storageKey="kl-theme"`
- Nas settings, remover `const [theme, setTheme] = useState(...)` e usar `const { theme, setTheme } = useTheme()`
- O tema persiste automaticamente via `localStorage`

