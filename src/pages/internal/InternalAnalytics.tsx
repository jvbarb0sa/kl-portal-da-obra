import { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, CalendarIcon, X, Wallet, Scale, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { format, parseISO, isAfter, isBefore, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useProjectStore, getProjectStages, getProjectCosts, getProjectSpent } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { formatCurrency } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SCurveChart } from '@/components/dashboard/SCurveChart';
import { ABCCostChart } from '@/components/dashboard/ABCCostChart';
import { CategoryDonutChart } from '@/components/dashboard/CategoryDonutChart';
import { MonthlyCostStackedChart } from '@/components/dashboard/MonthlyCostStackedChart';
import { AnalyticsProjectTable } from '@/components/dashboard/AnalyticsProjectTable';
import { SCurveDiagnostic } from '@/components/dashboard/SCurveDiagnostic';
import { ABCDetailTable } from '@/components/dashboard/ABCDetailTable';
import { SmartKpiCard } from '@/components/dashboard/SmartKpiCard';
import { EmptyState } from '@/components/EmptyState';
import { cn } from '@/lib/utils';
import { PageHero } from '@/components/PageHero';

const InternalAnalytics = () => {
  useChecklistStore();
  const { projects, costs } = useProjectStore();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();

  const selectedProject = selectedProjectId !== 'all'
    ? projects.find(p => p.id === selectedProjectId)
    : null;

  const projectCosts = selectedProjectId === 'all'
    ? costs
    : costs.filter(c => c.projectId === selectedProjectId);

  const filteredCosts = useMemo(() => {
    return projectCosts.filter(c => {
      const costDate = startOfDay(parseISO(c.date));
      if (dateFrom && isBefore(costDate, startOfDay(dateFrom))) return false;
      if (dateTo && isAfter(costDate, startOfDay(dateTo))) return false;
      return true;
    });
  }, [projectCosts, dateFrom, dateTo]);

  if (projects.length === 0) {
    return (
      <div className="p-7">
        <EmptyState
          icon={BarChart3}
          title="Sem dados para análise"
          description="Crie projetos e registre custos para visualizar os dashboards analíticos."
        />
      </div>
    );
  }

  const filteredStages = selectedProject ? getProjectStages(selectedProject.id) : [];

  // KPI calculations
  const totalBudget = selectedProject ? selectedProject.budget : projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = filteredCosts.reduce((s, c) => s + c.amount, 0);
  const balance = totalBudget - totalSpent;
  const progress = selectedProject
    ? getProjectProgressWithChecklist(selectedProject.id)
    : Math.round(projects.reduce((s, p) => s + getProjectProgressWithChecklist(p.id), 0) / projects.length);
  const budgetUsed = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const deviation = budgetUsed - progress;
  const pendingCosts = filteredCosts.filter(c => c.status === 'pending').length;
  const paidCosts = filteredCosts.filter(c => c.status === 'paid').length;

  const hasDateFilter = dateFrom || dateTo;

  // KPI interpretations
  const balanceTone: 'positive' | 'warning' | 'neutral' = balance > totalBudget * 0.3 ? 'positive' : balance > 0 ? 'warning' : 'warning';
  const deviationTone: 'positive' | 'warning' | 'neutral' = deviation <= 0 ? 'positive' : deviation <= 10 ? 'warning' : 'warning';
  const progressTone: 'positive' | 'warning' | 'neutral' = progress >= 50 ? 'positive' : progress >= 25 ? 'neutral' : 'warning';

  return (
    <div className="p-4 md:p-7 space-y-5">
      {/* Header + Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold text-foreground">Análises Avançadas</h1>
            <p className="text-[12px] text-muted-foreground/70 mt-0.5">Painel analítico operacional, Curva S, ABC e indicadores de performance</p>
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
              <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus className="p-3 pointer-events-auto" locale={ptBR} />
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
              <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus className="p-3 pointer-events-auto" locale={ptBR} />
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
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-5">
        <TabsList className="h-10">
          <TabsTrigger value="overview" className="text-[12px] gap-1.5 px-4">
            <BarChart3 className="h-3.5 w-3.5" />
            Visão Geral
          </TabsTrigger>
          <TabsTrigger value="scurve" className="text-[12px] gap-1.5 px-4">
            <TrendingUp className="h-3.5 w-3.5" />
            Curva S
          </TabsTrigger>
          <TabsTrigger value="abc" className="text-[12px] gap-1.5 px-4">
            <Scale className="h-3.5 w-3.5" />
            Curva ABC
          </TabsTrigger>
        </TabsList>

        {/* ─── OVERVIEW TAB ─── */}
        <TabsContent value="overview" className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-6 gap-3">
            <SmartKpiCard
              label="Orçamento Total"
              value={formatCurrency(totalBudget)}
              interpretation="Soma dos orçamentos planejados"
              interpretationTone="neutral"
            />
            <SmartKpiCard
              label="Realizado"
              value={formatCurrency(totalSpent)}
              interpretation={`${budgetUsed}% do orçamento consumido`}
              interpretationTone={budgetUsed > 90 ? 'warning' : 'neutral'}
              alert={budgetUsed > 90}
            />
            <SmartKpiCard
              label="Saldo Restante"
              value={formatCurrency(balance)}
              interpretation={balance > 0 ? `${100 - budgetUsed}% disponível` : 'Orçamento excedido'}
              interpretationTone={balanceTone}
              alert={balance <= 0}
            />
            <SmartKpiCard
              label="Avanço Físico"
              value={`${progress}%`}
              interpretation={progress >= 80 ? 'Fase final de execução' : progress >= 50 ? 'Em andamento' : 'Fase inicial'}
              interpretationTone={progressTone}
            />
            <SmartKpiCard
              label="Desvio Custo×Físico"
              value={`${deviation > 0 ? '+' : ''}${deviation}pp`}
              interpretation={
                deviation > 10 ? 'Custo muito acima do avanço' :
                deviation > 0 ? 'Custo levemente acima' :
                'Custo alinhado ou abaixo'
              }
              interpretationTone={deviationTone}
              alert={deviation > 10}
            />
            <SmartKpiCard
              label="Itens Pendentes"
              value={String(pendingCosts)}
              interpretation={`${paidCosts} pagos de ${filteredCosts.length} totais`}
              interpretationTone={pendingCosts > 5 ? 'warning' : 'neutral'}
            />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <CategoryDonutChart costs={filteredCosts} />
            <MonthlyCostStackedChart costs={filteredCosts} />
          </div>

          {/* Project table: only in "all projects" mode */}
          {selectedProjectId === 'all' && (
            <AnalyticsProjectTable projects={projects} costs={filteredCosts} />
          )}
        </TabsContent>

        {/* ─── S-CURVE TAB ─── */}
        <TabsContent value="scurve" className="space-y-5">
          {selectedProject ? (
            <>
              <SCurveChart project={selectedProject} stages={filteredStages} costs={filteredCosts} />
              <SCurveDiagnostic project={selectedProject} costs={filteredCosts} />
            </>
          ) : (
            <>
              {/* Mini S-curves grid for all projects */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {projects.map(p => (
                  <SCurveChart
                    key={p.id}
                    project={p}
                    stages={getProjectStages(p.id)}
                    costs={costs.filter(c => c.projectId === p.id)}
                  />
                ))}
              </div>
              {projects.length === 0 && (
                <div className="panel px-5 py-8 text-center">
                  <TrendingUp className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-[13px] text-muted-foreground/60">Nenhum projeto disponível</p>
                </div>
              )}
            </>
          )}
        </TabsContent>

        {/* ─── ABC TAB ─── */}
        <TabsContent value="abc" className="space-y-5">
          <ABCCostChart costs={filteredCosts} />
          <ABCDetailTable costs={filteredCosts} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default InternalAnalytics;
