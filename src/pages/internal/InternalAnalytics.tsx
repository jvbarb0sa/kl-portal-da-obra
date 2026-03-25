import { useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import { useProjectStore, getProjectStages, getProjectCosts, getProjectSpent } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { formatCurrency } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SCurveChart } from '@/components/dashboard/SCurveChart';
import { ABCCostChart } from '@/components/dashboard/ABCCostChart';
import { EmptyState } from '@/components/EmptyState';

const InternalAnalytics = () => {
  useChecklistStore();
  const { projects, costs } = useProjectStore();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');

  if (projects.length === 0) {
    return (
      <div className="p-7 max-w-[1200px]">
        <EmptyState
          icon={BarChart3}
          title="Sem dados para análise"
          description="Crie projetos e registre custos para visualizar os dashboards analíticos."
        />
      </div>
    );
  }

  const selectedProject = selectedProjectId !== 'all'
    ? projects.find(p => p.id === selectedProjectId)
    : null;

  const filteredCosts = selectedProjectId === 'all'
    ? costs
    : costs.filter(c => c.projectId === selectedProjectId);

  const filteredStages = selectedProject
    ? getProjectStages(selectedProject.id)
    : [];

  // Summary KPIs
  const totalBudget = selectedProject ? selectedProject.budget : projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = selectedProject ? getProjectSpent(selectedProject.id) : projects.reduce((s, p) => s + getProjectSpent(p.id), 0);
  const progress = selectedProject ? getProjectProgressWithChecklist(selectedProject.id) : 
    Math.round(projects.reduce((s, p) => s + getProjectProgressWithChecklist(p.id), 0) / projects.length);
  const budgetUsed = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  return (
    <div className="p-4 md:p-7 max-w-[1200px] space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-foreground">Análises Avançadas</h1>
          <p className="text-[12px] text-muted-foreground/70 mt-0.5">Curva S e Curva ABC para acompanhamento físico-financeiro</p>
        </div>
        <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
          <SelectTrigger className="w-[220px] h-9 text-[13px]">
            <SelectValue placeholder="Selecione um projeto" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Projetos</SelectItem>
            {projects.map(p => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Orçamento', value: formatCurrency(totalBudget), sub: 'Total planejado' },
          { label: 'Realizado', value: formatCurrency(totalSpent), sub: `${budgetUsed}% do orçamento` },
          { label: 'Avanço Físico', value: `${progress}%`, sub: 'Progresso médio' },
          { label: 'Itens de Custo', value: String(filteredCosts.length), sub: `${filteredCosts.filter(c => c.status === 'paid').length} pagos` },
        ].map((kpi) => (
          <div key={kpi.label} className="panel px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 mb-1">{kpi.label}</p>
            <p className="text-[18px] font-bold text-foreground leading-tight">{kpi.value}</p>
            <p className="text-[11px] text-muted-foreground/50 mt-0.5">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* S-Curve: only for individual project */}
      {selectedProject ? (
        <SCurveChart project={selectedProject} stages={filteredStages} costs={filteredCosts} />
      ) : (
        <div className="panel px-5 py-8 text-center">
          <TrendingUp className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-[13px] text-muted-foreground/60">Selecione um projeto específico para visualizar a Curva S</p>
        </div>
      )}

      {/* ABC Cost Curve */}
      <ABCCostChart costs={filteredCosts} />
    </div>
  );
};

export default InternalAnalytics;
