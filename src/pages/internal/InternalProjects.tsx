import { useState, useMemo } from 'react';
import { differenceInCalendarDays } from 'date-fns';
import { useProjectStore } from '@/stores/projectStore';
import { useClientStore } from '@/stores/clientStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CreateProjectWizard } from '@/components/CreateProjectWizard';
import { ProjectStatusTabs, type StatusFilter } from '@/components/projects/ProjectStatusTabs';
import { ProjectTableRow } from '@/components/projects/ProjectTableRow';
import { ProjectMobileCard } from '@/components/projects/ProjectMobileCard';
import { EditProjectDialog } from '@/components/projects/EditProjectDialog';
import { DeleteProjectDialog } from '@/components/projects/DeleteProjectDialog';
import { getClient } from '@/stores/clientStore';
import { cn, formatCurrency } from '@/lib/utils';
import {
  AlertTriangle,
  ArrowUpDown,
  Banknote,
  CalendarClock,
  ListFilter,
  Plus,
  Search,
  TrendingUp,
} from 'lucide-react';
import type { Project } from '@/types';

type SortKey = 'name' | 'client' | 'status' | 'progress' | 'budget' | 'deadline';

const InternalProjects = () => {
  useChecklistStore();
  const { projects } = useProjectStore();
  const { clients } = useClientStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);

  const today = useMemo(() => new Date(), []);
  const activeOrCooling = useMemo(
    () => projects.filter(p => p.status === 'active' || p.status === 'cooling').length,
    [projects],
  );
  const riskCount = useMemo(() => projects.filter(p => p.status === 'risk').length, [projects]);
  const overdueCount = useMemo(
    () => projects.filter(p => !['completed', 'lost'].includes(p.status) && differenceInCalendarDays(new Date(p.deadline), today) < 0).length,
    [projects, today],
  );
  const dueSoonCount = useMemo(
    () => projects.filter(p => {
      if (['completed', 'lost'].includes(p.status)) return false;
      const days = differenceInCalendarDays(new Date(p.deadline), today);
      return days >= 0 && days <= 30;
    }).length,
    [projects, today],
  );
  const totalBudget = useMemo(() => projects.reduce((sum, project) => sum + project.budget, 0), [projects]);
  const avgProgress = useMemo(() => {
    if (projects.length === 0) return 0;
    return Math.round(projects.reduce((sum, project) => sum + getProjectProgressWithChecklist(project.id), 0) / projects.length);
  }, [projects]);

  const statusFiltered = useMemo(() => {
    if (statusFilter === 'all') return projects;
    if (statusFilter === 'active') return projects.filter(p => p.status === 'active' || p.status === 'cooling');
    return projects.filter(p => p.status === statusFilter);
  }, [projects, statusFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return statusFiltered;
    return statusFiltered.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (getClient(p.clientId)?.company || '').toLowerCase().includes(q) ||
      (p.city || '').toLowerCase().includes(q) ||
      (p.address || '').toLowerCase().includes(q)
    );
  }, [search, statusFiltered]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let va: string | number;
      let vb: string | number;
      switch (sortKey) {
        case 'name': va = a.name.toLowerCase(); vb = b.name.toLowerCase(); break;
        case 'client': va = (getClient(a.clientId)?.company || '').toLowerCase(); vb = (getClient(b.clientId)?.company || '').toLowerCase(); break;
        case 'status': va = a.status; vb = b.status; break;
        case 'progress': va = getProjectProgressWithChecklist(a.id); vb = getProjectProgressWithChecklist(b.id); break;
        case 'budget': va = a.budget; vb = b.budget; break;
        case 'deadline': va = a.deadline; vb = b.deadline; break;
        default: va = a.name; vb = b.name;
      }
      if (typeof va === 'string' && typeof vb === 'string') {
        return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      return sortAsc ? (va as number) - (vb as number) : (vb as number) - (va as number);
    });
  }, [filtered, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const sortLabel: Record<SortKey, string> = {
    name: 'nome',
    client: 'cliente',
    status: 'status',
    progress: 'progresso',
    budget: 'orçamento',
    deadline: 'prazo',
  };

  const SortableHead = ({ label, field, className = '' }: { label: string; field: SortKey; className?: string }) => (
    <th
      className={`text-left px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/80 cursor-pointer select-none hover:text-foreground transition-colors ${className}`}
      onClick={() => handleSort(field)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown className={`h-3 w-3 ${sortKey === field ? 'opacity-80' : 'opacity-25'}`} />
      </span>
    </th>
  );

  const kpis = [
    {
      label: 'Carteira',
      value: projects.length,
      detail: `${activeOrCooling} em andamento`,
      icon: ListFilter,
      tone: 'neutral',
    },
    {
      label: 'Atenção',
      value: riskCount + overdueCount,
      detail: `${riskCount} em risco · ${overdueCount} atrasada${overdueCount === 1 ? '' : 's'}`,
      icon: AlertTriangle,
      tone: riskCount + overdueCount > 0 ? 'danger' : 'neutral',
    },
    {
      label: 'Próximos 30 dias',
      value: dueSoonCount,
      detail: dueSoonCount > 0 ? 'prazo chegando' : 'sem vencimentos críticos',
      icon: CalendarClock,
      tone: dueSoonCount > 0 ? 'warning' : 'neutral',
    },
    {
      label: 'Orçamento total',
      value: formatCurrency(totalBudget),
      detail: `${avgProgress}% de avanço médio`,
      icon: Banknote,
      tone: 'success',
    },
  ] as const;

  return (
    <div className="p-5 md:p-7 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[18px] font-semibold text-foreground tracking-tight">Projetos</h1>
            {riskCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-[6px] border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/20 dark:text-amber-400">
                <AlertTriangle className="h-3 w-3" />
                revisar carteira
              </span>
            )}
          </div>
          <p className="text-[12px] text-muted-foreground mt-1">
            <span className="font-mono-data text-foreground font-semibold">{projects.length}</span> obra{projects.length !== 1 ? 's' : ''}
            {activeOrCooling > 0 && <> · <span className="font-mono-data text-foreground font-semibold">{activeOrCooling}</span> em andamento</>}
            {riskCount > 0 && <> · <span className="font-mono-data text-status-warning font-semibold">{riskCount}</span> exige{riskCount > 1 ? 'm' : ''} atenção</>}
          </p>
        </div>
        <Button className="gap-1.5 h-[36px] w-full sm:w-auto" size="sm" onClick={() => setWizardOpen(true)}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Nova obra</span>
          <span className="sm:hidden">Nova</span>
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-[6px] border border-border bg-card px-6 py-10 text-center">
          <p className="text-[13px] text-muted-foreground mb-4">Nenhuma obra cadastrada.</p>
          <Button size="sm" onClick={() => setWizardOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" /> Criar primeira obra
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map(({ label, value, detail, icon: Icon, tone }) => (
              <div key={label} className="panel px-4 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
                    <p className="mt-1 text-[20px] font-semibold text-foreground tabular-nums">{value}</p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{detail}</p>
                  </div>
                  <div className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border',
                    tone === 'danger' && 'border-red-200 bg-red-50 text-red-600 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400',
                    tone === 'warning' && 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400',
                    tone === 'success' && 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400',
                    tone === 'neutral' && 'border-border bg-secondary/40 text-muted-foreground',
                  )}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="panel overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-border px-3 py-3 lg:flex-row lg:items-center">
              <ProjectStatusTabs projects={projects} value={statusFilter} onChange={setStatusFilter} />
              <div className="relative lg:ml-auto w-full lg:w-[340px]">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/60" />
                <Input
                  placeholder="Buscar por obra, cliente, cidade ou endereço"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="h-[34px] border-border/70 bg-background pl-9 pr-3 text-[12.5px]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-muted-foreground">
                <span className="font-mono-data font-semibold text-foreground">{filtered.length}</span> resultado{filtered.length !== 1 ? 's' : ''} · ordenado por {sortLabel[sortKey]} {sortAsc ? 'crescente' : 'decrescente'}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>Avanço médio filtrado: <strong className="text-foreground">{filtered.length > 0 ? Math.round(filtered.reduce((sum, p) => sum + getProjectProgressWithChecklist(p.id), 0) / filtered.length) : 0}%</strong></span>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="border-t border-border px-6 py-12 text-center">
                <Search className="mx-auto mb-3 h-7 w-7 text-muted-foreground/40" />
                <p className="text-[13px] font-medium text-foreground">Nenhuma obra corresponde aos filtros</p>
                <p className="mt-1 text-[12px] text-muted-foreground">Ajuste a busca ou mude o status selecionado.</p>
              </div>
            ) : (
              <>
                <div className="space-y-2.5 border-t border-border p-3 md:hidden">
                  {sorted.map((project, i) => (
                    <ProjectMobileCard
                      key={project.id}
                      project={project}
                      index={i}
                      onEdit={setEditingProject}
                      onDelete={setDeletingProject}
                    />
                  ))}
                </div>

                <div className="hidden border-t border-border md:block">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-secondary/30">
                      <tr className="border-b border-border">
                        <SortableHead label="Projeto" field="name" />
                        <SortableHead label="Cliente" field="client" />
                        <SortableHead label="Status" field="status" />
                        <th className="text-left px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/80">Etapa</th>
                        <SortableHead label="Progresso" field="progress" />
                        <SortableHead label="Orçamento" field="budget" className="text-right hidden lg:table-cell" />
                        <SortableHead label="Prazo" field="deadline" className="text-right hidden lg:table-cell" />
                        <th className="w-10 px-3 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {sorted.map(project => (
                        <ProjectTableRow
                          key={project.id}
                          project={project}
                          onEdit={setEditingProject}
                          onDelete={setDeletingProject}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              </>
            )}
          </div>
        </>
      )}

      <CreateProjectWizard open={wizardOpen} onOpenChange={setWizardOpen} clients={clients} existingProjects={projects} />
      <EditProjectDialog project={editingProject} clients={clients} open={!!editingProject} onOpenChange={open => { if (!open) setEditingProject(null); }} />
      <DeleteProjectDialog project={deletingProject} onClose={() => setDeletingProject(null)} />
    </div>
  );
};

export default InternalProjects;
