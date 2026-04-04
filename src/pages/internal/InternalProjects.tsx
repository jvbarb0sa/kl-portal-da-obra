import { useState, useMemo } from 'react';
import { useProjectStore, getProjectSpent } from '@/stores/projectStore';
import { useClientStore } from '@/stores/clientStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { useIsMobile } from '@/hooks/use-mobile';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PageHero } from '@/components/PageHero';
import { CreateProjectWizard } from '@/components/CreateProjectWizard';
import { ProjectsSummaryStrip } from '@/components/projects/ProjectsSummaryStrip';
import { ProjectStatusTabs, type StatusFilter } from '@/components/projects/ProjectStatusTabs';
import { ProjectTableRow } from '@/components/projects/ProjectTableRow';
import { ProjectMobileCard } from '@/components/projects/ProjectMobileCard';
import { EditProjectDialog } from '@/components/projects/EditProjectDialog';
import { DeleteProjectDialog } from '@/components/projects/DeleteProjectDialog';
import { getClient } from '@/stores/clientStore';
import { Plus, Search, ArrowUpDown } from 'lucide-react';
import type { Project } from '@/types';

type SortKey = 'name' | 'client' | 'status' | 'progress' | 'budget' | 'deadline';

const InternalProjects = () => {
  useChecklistStore();
  const { projects } = useProjectStore();
  const { clients } = useClientStore();
  const isMobile = useIsMobile();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);

  // Filter by status
  const statusFiltered = statusFilter === 'all'
    ? projects
    : statusFilter === 'active'
      ? projects.filter(p => p.status === 'active' || p.status === 'cooling')
      : projects.filter(p => p.status === statusFilter);

  // Filter by search
  const filtered = statusFiltered.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    getClient(p.clientId)?.company.toLowerCase().includes(search.toLowerCase())
  );

  // Sort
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

  const SortableHead = ({ label, field, className = '' }: { label: string; field: SortKey; className?: string }) => (
    <th
      className={`text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground cursor-pointer select-none hover:text-foreground transition-colors ${className}`}
      onClick={() => handleSort(field)}
    >
      <span className="flex items-center gap-1">
        {label}
        <ArrowUpDown className={`h-3 w-3 transition-opacity ${sortKey === field ? 'opacity-80' : 'opacity-30'}`} />
      </span>
    </th>
  );

  return (
    <div className="p-5 md:p-7 space-y-5">
      <PageHero title="Projetos" subtitle={`${projects.length} projetos cadastrados`}>
        <Button className="gap-2" size={isMobile ? 'sm' : 'default'} onClick={() => setWizardOpen(true)}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Novo Projeto</span>
          <span className="sm:hidden">Novo</span>
        </Button>
      </PageHero>

      {projects.length === 0 ? (
        <div className="py-12">
          <p className="text-[15px] text-muted-foreground mb-4">Nenhum projeto cadastrado ainda.</p>
          <Button onClick={() => setWizardOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Criar primeiro projeto
          </Button>
        </div>
      ) : (
        <>
          {/* Summary Strip */}
          <ProjectsSummaryStrip projects={projects} />

          {/* Filters row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <ProjectStatusTabs projects={projects} value={statusFilter} onChange={setStatusFilter} />
            <div className="relative sm:ml-auto w-full sm:w-auto sm:min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar projeto ou cliente..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-[34px] text-[13px]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-[14px] text-muted-foreground">Nenhum projeto encontrado com esses filtros.</p>
            </div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="md:hidden space-y-2.5">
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

              {/* Desktop table */}
              <div className="hidden md:block rounded-[8px] border border-border bg-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <SortableHead label="Projeto" field="name" />
                        <SortableHead label="Cliente" field="client" />
                        <SortableHead label="Status" field="status" />
                        <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Etapa Atual</th>
                        <SortableHead label="Progresso" field="progress" />
                        <SortableHead label="Orçamento" field="budget" className="text-right hidden lg:table-cell" />
                        <SortableHead label="Prazo" field="deadline" className="text-right hidden lg:table-cell" />
                        <th className="w-10 px-3 py-2.5"></th>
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
        </>
      )}

      <CreateProjectWizard open={wizardOpen} onOpenChange={setWizardOpen} clients={clients} existingProjects={projects} />
      <EditProjectDialog project={editingProject} clients={clients} open={!!editingProject} onOpenChange={open => { if (!open) setEditingProject(null); }} />
      <DeleteProjectDialog project={deletingProject} onClose={() => setDeletingProject(null)} />
    </div>
  );
};

export default InternalProjects;
