import { useState } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { useClientStore } from '@/stores/clientStore';
import { useChecklistStore } from '@/stores/checklistStore';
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
import { Plus, Search } from 'lucide-react';
import type { Project } from '@/types';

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
                {filtered.map((project, i) => (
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
                        <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Projeto</th>
                        <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Cliente</th>
                        <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Status</th>
                        <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Etapa Atual</th>
                        <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Progresso</th>
                        <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground hidden lg:table-cell">Orçamento</th>
                        <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground hidden lg:table-cell">Prazo</th>
                        <th className="w-10 px-3 py-2.5"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {filtered.map(project => (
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
