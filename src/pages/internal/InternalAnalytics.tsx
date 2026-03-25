import { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, CalendarIcon, X } from 'lucide-react';
import { format, parseISO, isAfter, isBefore, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useProjectStore, getProjectStages, getProjectCosts, getProjectSpent } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { formatCurrency, cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SCurveChart } from '@/components/dashboard/SCurveChart';
import { ABCCostChart } from '@/components/dashboard/ABCCostChart';
import { EmptyState } from '@/components/EmptyState';

const InternalAnalytics = () => {
  useChecklistStore();
  const { projects, costs } = useProjectStore();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();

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

  const projectCosts = selectedProjectId === 'all'
    ? costs
    : costs.filter(c => c.projectId === selectedProjectId);

  // Apply date filter
  const filteredCosts = useMemo(() => {
    return projectCosts.filter(c => {
      const costDate = startOfDay(parseISO(c.date));
      if (dateFrom && isBefore(costDate, startOfDay(dateFrom))) return false;
      if (dateTo && isAfter(costDate, startOfDay(dateTo))) return false;
      return true;
    });
  }, [projectCosts, dateFrom, dateTo]);

  const filteredStages = selectedProject
    ? getProjectStages(selectedProject.id)
    : [];

  // Summary KPIs
  const totalBudget = selectedProject ? selectedProject.budget : projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = filteredCosts.reduce((s, c) => s + c.amount, 0);
  const progress = selectedProject ? getProjectProgressWithChecklist(selectedProject.id) : 
    Math.round(projects.reduce((s, p) => s + getProjectProgressWithChecklist(p.id), 0) / projects.length);
  const budgetUsed = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const hasDateFilter = dateFrom || dateTo;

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

      {/* Date filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-medium text-muted-foreground/70">Período:</span>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className={cn("h-8 text-[12px] gap-1.5", !dateFrom && "text-muted-foreground")}>
              <CalendarIcon className="h-3.5 w-3.5" />
              {dateFrom ? format(dateFrom, "dd/MM/yyyy") : "Data início"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={dateFrom}
              onSelect={setDateFrom}
              initialFocus
              className={cn("p-3 pointer-events-auto")}
              locale={ptBR}
            />
          </PopoverContent>
        </Popover>
        <span className="text-[11px] text-muted-foreground/50">até</span>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className={cn("h-8 text-[12px] gap-1.5", !dateTo && "text-muted-foreground")}>
              <CalendarIcon className="h-3.5 w-3.5" />
              {dateTo ? format(dateTo, "dd/MM/yyyy") : "Data fim"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={dateTo}
              onSelect={setDateTo}
              initialFocus
              className={cn("p-3 pointer-events-auto")}
              locale={ptBR}
            />
          </PopoverContent>
        </Popover>
        {hasDateFilter && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-[11px] text-muted-foreground gap-1"
            onClick={() => { setDateFrom(undefined); setDateTo(undefined); }}
          >
            <X className="h-3 w-3" />
            Limpar
          </Button>
        )}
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
