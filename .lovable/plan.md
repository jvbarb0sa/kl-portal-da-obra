

## Plano: Rebranding de cores — Laranja #FF5948 como primária + Navy #041D6F

### Resumo

Substituir o azul primário por **#FF5948** (sunset orange), usar **#041D6F** como azul secundário/sidebar, e aplicar preto **#1E1E1E** e branco **#FFFFFF** como base. A paleta sunset-orange será usada para variações.

### Conversões HSL

| Hex | HSL |
|---|---|
| #FF5948 | 6 100% 64% |
| #041D6F | 226 93% 23% |
| #1E1E1E | 0 0% 12% |
| #FFFFFF | 0 0% 100% |

### Alterações em `src/index.css`

**Light mode (`:root`)**:
- `--primary`: `214 89% 53%` → `6 100% 64%` (orange)
- `--primary-foreground`: `0 0% 100%` (white)
- `--foreground`: `0 0% 12%` (#1E1E1E)
- `--card-foreground`, `--popover-foreground`, `--secondary-foreground`, `--accent-foreground`: mesma foreground `0 0% 12%`
- `--ring`: `6 100% 64%`
- `--destructive`: manter vermelho separado (já é vermelho)
- `--sidebar-background`: `226 93% 23%` (navy)
- `--sidebar-foreground`: `0 0% 85%` (claro sobre navy)
- `--sidebar-primary`: `6 100% 64%` (orange)
- `--sidebar-primary-foreground`: `0 0% 100%`
- `--sidebar-accent`: `226 80% 18%` (navy mais escuro)
- `--sidebar-accent-foreground`: `0 0% 95%`
- `--sidebar-border`: `226 60% 30%`
- `--sidebar-ring`: `6 100% 64%`
- `--status-active`: `6 100% 64%` (orange, alinhado ao primary)
- Charts: migrar para tons de orange/navy baseados na paleta sunset

**Dark mode (`.dark`)**:
- `--primary`: `6 100% 60%`
- `--primary-foreground`: `0 0% 100%`
- `--background`: `0 0% 7%` (baseado no #1E1E1E)
- `--foreground`: `0 0% 95%`
- `--ring`: `6 100% 60%`
- Sidebar dark: navy mais escuro (`226 93% 12%`)
- `--sidebar-primary`: `6 100% 60%`
- Charts dark: tons ajustados para orange/navy

**Nenhum outro arquivo precisa mudar** — todo o sistema de cores é baseado nas CSS variables.

