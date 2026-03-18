import { projects, getClient, getProjectStages } from '@/data/mock';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const InternalProjects = () => {
  useChecklistStore();
  const [search, setSearch] = useState('');
  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    getClient(p.clientId)?.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Projetos</h1>
          <p className="text-sm text-muted-foreground mt-1">{projects.length} projetos cadastrados</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Projeto
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar projeto ou cliente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <div className="panel">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Projeto</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Cliente</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Etapa Atual</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Progresso</th>
                <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Orçamento</th>
                <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Prazo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((project) => {
                const client = getClient(project.clientId);
                const progress = getProjectProgressWithChecklist(project.id);
                const stages = getProjectStages(project.id);
                const currentStage = stages.find((s) => s.id === project.currentStageId);

                return (
                  <tr key={project.id} className="hover:bg-muted/40 transition-colors duration-150">
                    <td className="px-5 py-4">
                      <Link to={`/internal/projects/${project.id}`} className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                        {project.name}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">{client?.company}</td>
                    <td className="px-5 py-4"><StatusBadge status={project.status} /></td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">{currentStage?.name || '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 w-32">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full bg-status-${project.status}`} style={{ width: `${progress}%` }} />
                        </div>
                        <span className="font-mono-data text-xs text-muted-foreground w-8 text-right">{progress}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <p className="font-mono-data text-sm text-foreground">R$ {(project.budget / 1000).toFixed(0)}k</p>
                      <p className="font-mono-data text-xs text-muted-foreground">gasto: R$ {(project.spent / 1000).toFixed(0)}k</p>
                    </td>
                    <td className="px-5 py-4 text-right font-mono-data text-sm text-muted-foreground">
                      {new Date(project.deadline).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InternalProjects;
