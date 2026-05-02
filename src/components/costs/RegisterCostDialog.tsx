import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import type { Project } from '@/types';

interface RegisterCostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Project[];
  /** When a project is preselected (from URL filter), skip selection and go straight in. */
  preselectedProjectId?: string | null;
}

/**
 * The page of /internal/costs is read-only by design (per "Centralized Cost Entry" rule):
 * costs are entered inside each project's Financial Panel. This dialog routes the user
 * there with a single click after picking the right project.
 */
export function RegisterCostDialog({ open, onOpenChange, projects, preselectedProjectId }: RegisterCostDialogProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...projects].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) return sorted;
    return sorted.filter(p => p.name.toLowerCase().includes(q));
  }, [projects, query]);

  function go(projectId: string) {
    onOpenChange(false);
    navigate(`/internal/projects/${projectId}/financial`);
  }

  // Direct shortcut when there's already a project filter active.
  if (preselectedProjectId && open) {
    queueMicrotask(() => go(preselectedProjectId));
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Registrar custo</DialogTitle>
          <DialogDescription>
            Escolha o projeto. Você será levado ao Painel Financeiro para lançar o custo.
          </DialogDescription>
        </DialogHeader>

        <div className="relative mt-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            placeholder="Buscar projeto..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>

        <div className="max-h-[320px] overflow-y-auto -mx-6 px-3 mt-2 divide-y divide-border">
          {list.length === 0 ? (
            <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">Nenhum projeto encontrado.</p>
          ) : (
            list.map((p) => (
              <button
                key={p.id}
                onClick={() => go(p.id)}
                className="w-full text-left px-3 py-2.5 hover:bg-muted/50 rounded-[6px] transition-[background-color] duration-[120ms] ease-out"
              >
                <p className="text-[13px] font-medium text-foreground truncate">{p.name}</p>
                <p className="text-[10.5px] text-muted-foreground capitalize">{p.status}</p>
              </button>
            ))
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
