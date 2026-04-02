import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from '@/stores/projectStore';
import { useClientStore } from '@/stores/clientStore';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Building2,
  Calculator,
  CalendarDays,
  FileText,
  HardHat,
  LayoutGrid,
  LineChart,
  MessageCircle,
  Phone,
  Settings,
  Users,
  BarChart3,
} from 'lucide-react';

interface CommandPaletteProps {
  basePath: string;
}

const internalPages = [
  { title: 'Dashboard', url: '/internal/dashboard', icon: LayoutGrid },
  { title: 'Projetos', url: '/internal/projects', icon: HardHat },
  { title: 'Custos', url: '/internal/costs', icon: Calculator },
  { title: 'Equipe', url: '/internal/team', icon: Users },
  { title: 'Timeline', url: '/internal/timeline', icon: LineChart },
  { title: 'Empresas', url: '/internal/clients', icon: Building2 },
  { title: 'Chat', url: '/internal/chat', icon: MessageCircle },
  { title: 'Análises', url: '/internal/analytics', icon: BarChart3 },
  { title: 'Configurações', url: '/internal/settings', icon: Settings },
];

const clientPages = [
  { title: 'Visão Geral', url: '/client/dashboard', icon: LayoutGrid },
  { title: 'Minhas Obras', url: '/client/projects', icon: HardHat },
  { title: 'Cronograma', url: '/client/timeline', icon: CalendarDays },
  { title: 'Documentos', url: '/client/documents', icon: FileText },
  { title: 'Equipe Técnica', url: '/client/team', icon: Users },
  { title: 'Chamadas', url: '/client/calls', icon: Phone },
  { title: 'Configurações', url: '/client/settings', icon: Settings },
];

export function CommandPalette({ basePath }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { projects } = useProjectStore();
  const { clients } = useClientStore();

  const isInternal = basePath === '/internal';
  const pages = isInternal ? internalPages : clientPages;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const go = useCallback(
    (path: string) => {
      navigate(path);
      setOpen(false);
    },
    [navigate]
  );

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 h-[34px] px-3 text-[13px] rounded-lg border transition-all duration-150 bg-accent border-border text-muted-foreground hover:text-foreground hover:border-foreground/20 max-w-[240px] w-full"
      >
        <span className="flex-1 text-left truncate">Buscar...</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Buscar projetos, páginas, empresas..." />
        <CommandList>
          <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>

          {/* Pages */}
          <CommandGroup heading="Páginas">
            {pages.map((page) => (
              <CommandItem key={page.url} onSelect={() => go(page.url)} className="gap-2.5">
                <page.icon className="h-4 w-4 text-muted-foreground" />
                <span>{page.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          {/* Projects */}
          {projects.length > 0 && (
            <CommandGroup heading="Projetos">
              {projects.map((project) => (
                <CommandItem
                  key={project.id}
                  onSelect={() => go(`${basePath}/projects/${project.id}`)}
                  className="gap-2.5"
                >
                  <HardHat className="h-4 w-4 text-muted-foreground" />
                  <span>{project.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {/* Clients (internal only) */}
          {isInternal && clients.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Empresas">
                {clients.map((client) => (
                  <CommandItem
                    key={client.id}
                    onSelect={() => go(`${basePath}/clients`)}
                    className="gap-2.5"
                  >
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>{client.company}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{client.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
