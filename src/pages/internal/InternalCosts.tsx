import { useState, useMemo, useEffect } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { EmptyState } from '@/components/EmptyState';
import { useIsMobile } from '@/hooks/use-mobile';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { EditCostDialog } from '@/components/EditCostDialog';
import { CostStatusSelect } from '@/components/CostStatusSelect';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { DataTable, type ColumnDef } from '@/components/ui/data-table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Cost, CostCategory, CostStatus } from '@/types';
import { PageHero } from '@/components/PageHero';
import { ChevronRight, ChevronDown, DollarSign, Search, Pencil, X } from 'lucide-react';

/* ── Labels & options ── */
const costCategoryLabel: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subcontrato',
  other: 'Outro',
};

const statusOptions: { value: CostStatus; label: string }[] = [
  { value: 'pending', label: 'Pendente' },
  { value: 'approved', label: 'Aprovado' },
  { value: 'paid', label: 'Pago' },
];

const categoryOptions: { value: CostCategory; label: string }[] = [
  { value: 'material', label: 'Material' },
  { value: 'labor', label: 'Mão de Obra' },
  { value: 'equipment', label: 'Equipamento' },
  { value: 'subcontract', label: 'Subcontrato' },
  { value: 'other', label: 'Outro' },
];

const statusColor: Record<CostStatus, string> = {
  pending: 'bg-[hsl(var(--status-warning)/0.12)] text-[hsl(var(--status-warning))] border-[hsl(var(--status-warning)/0.2)]',
  approved: 'bg-[hsl(var(--status-info)/0.12)] text-[hsl(var(--status-info))] border-[hsl(var(--status-info)/0.2)]',
  paid: 'bg-[hsl(var(--status-success)/0.12)] text-[hsl(var(--status-success))] border-[hsl(var(--status-success)/0.2)]',
};

const categoryColor: Record<CostCategory, string> = {
  material: 'bg-[hsl(var(--chart-1)/0.1)] text-[hsl(var(--chart-1))]',
  labor: 'bg-[hsl(var(--chart-2)/0.1)] text-[hsl(var(--chart-2))]',
  equipment: 'bg-[hsl(var(--chart-4)/0.1)] text-[hsl(var(--chart-4))]',
  subcontract: 'bg-[hsl(var(--chart-3)/0.1)] text-[hsl(var(--chart-3))]',
  other: 'bg-secondary text-muted-foreground',
};

const statusDot: Record<CostStatus, string> = {
  pending: 'bg-[hsl(var(--status-warning))]',
  approved: 'bg-[hsl(var(--status-info))]',
  paid: 'bg-[hsl(var(--status-success))]',
};

/* ── Helpers ── */
function budgetColor(pct: number) {
  if (pct < 50) return 'text-[hsl(var(--status-success))]';
  if (pct < 80) return 'text-[hsl(var(--status-warning))]';
  return 'text-[hsl(var(--status-error))]';
}

function budgetBarClass(pct: number) {
  if (pct < 50) return '[&>div]:bg-[hsl(var(--status-success))]';
  if (pct < 80) return '[&>div]:bg-[hsl(var(--status-warning))]';
  return '[&>div]:bg-[hsl(var(--status-error))]';
}

/* ── Cost table columns ── */
function useCostColumns(onEdit: (cost: Cost) => void): ColumnDef<Cost, unknown>[] {
  return useMemo(() => [
    {
      accessorKey: 'description',
      header: 'Descrição',
      cell: ({ row }) => (
        <span className="text-sm text-foreground max-w-[260px] truncate block">{row.original.description}</span>
      ),
    },
    {
      accessorKey: 'category',
      header: 'Categoria',
      cell: ({ row }) => (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${categoryColor[row.original.category]}`}>
          {costCategoryLabel[row.original.category]}
        </span>
      ),
    },
    {
      accessorKey: 'vendor',
      header: 'Fornecedor',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">{row.original.vendor || '-'}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <div onClick={(e) => e.stopPropagation()}>
          <CostStatusSelect costId={row.original.id} currentStatus={row.original.status} />
        </div>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Valor',
      cell: ({ row }) => (
        <span className="font-mono-data text-sm font-semibold text-foreground text-right block">
          {formatCurrency(row.original.amount)}
        </span>
      ),
    },
    {
      accessorKey: 'date',
      header: 'Data',
      cell: ({ row }) => (
        <span className="font-mono-data text-xs text-muted-foreground text-right block">
          {format(new Date(row.original.date), 'dd/MM/yy')}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row }) => (
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(row.original); }}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-accent"
        >
          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      ),
    },
  ], [onEdit]);
}

/* ── Page ── */
const InternalCosts = () => {
  const { projects, costs } = useProjectStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [editingCost, setEditingCost] = useState<Cost | null>(null);
  const [statusFilter, setStatusFilter] = useState<CostStatus | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CostCategory | null>(null);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState<string | null>(null);
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  const columns = useCostColumns(setEditingCost);

  const hasFilters = statusFilter !== null || categoryFilter !== null || search.length > 0 || projectFilter !== null;

  const filteredCosts = useMemo(() => {
    const q = search.toLowerCase();
    return costs.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (categoryFilter && c.category !== categoryFilter) return false;
      if (q && !c.description.toLowerCase().includes(q) && !(c.vendor || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [costs, statusFilter, categoryFilter, search]);

  /* ── Global KPIs ── */
  const globalPending = costs.filter((c) => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
  const globalApproved = costs.filter((c) => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
  const globalPaid = costs.filter((c) => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
  const globalTotal = globalPending + globalApproved + globalPaid;
  const paidPct = globalTotal > 0 ? (globalPaid / globalTotal) * 100 : 0;
  const approvedPct = globalTotal > 0 ? (globalApproved / globalTotal) * 100 : 0;
  const pendingPct = globalTotal > 0 ? (globalPending / globalTotal) * 100 : 0;

  /* ── Projects with costs ── */
  const projectsWithCosts = useMemo(() => {
    let base = projects;
    if (projectFilter) {
      base = projects.filter((p) => p.id === projectFilter);
    }
    const mapped = base.map((project) => {
      const projectCosts = filteredCosts.filter((c) => c.projectId === project.id);
      const pending = projectCosts.filter((c) => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
      const approved = projectCosts.filter((c) => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
      const paid = projectCosts.filter((c) => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
      const total = pending + approved + paid;
      const budgetPct = project.budget > 0 ? (total / project.budget) * 100 : 0;
      return { project, costs: projectCosts, pending, approved, paid, total, budgetPct };
    });
    // If text/status/category filters are active (not project filter alone), hide projects with no matching costs
    const hasContentFilters = statusFilter !== null || categoryFilter !== null || search.length > 0;
    const visible = hasContentFilters ? mapped.filter((p) => p.costs.length > 0) : mapped;
    return visible.sort((a, b) => {
      if (a.costs.length > 0 && b.costs.length === 0) return -1;
      if (a.costs.length === 0 && b.costs.length > 0) return 1;
      if (a.costs.length > 0 && b.costs.length > 0) return b.total - a.total;
      return a.project.name.localeCompare(b.project.name);
    });
  }, [projects, filteredCosts, hasFilters, projectFilter, statusFilter, categoryFilter, search]);

  // Auto-expand: first project (largest total) expanded by default, rest collapsed
  useEffect(() => {
    if (projectsWithCosts.length > 0) {
      const firstWithCosts = projectsWithCosts.find((p) => p.costs.length > 0);
      if (projectFilter) {
        setExpandedProjects(new Set(projectsWithCosts.map((p) => p.project.id)));
      } else if (firstWithCosts && expandedProjects.size === 0) {
        setExpandedProjects(new Set([firstWithCosts.project.id]));
      }
    }
  }, [projectsWithCosts.length, projectFilter]);

  const totalFilteredCosts = filteredCosts.length;
  const totalProjectsWithCosts = projectsWithCosts.length;

  function toggleProject(id: string) {
    setExpandedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearFilters() {
    setStatusFilter(null);
    setCategoryFilter(null);
    setSearch('');
    setProjectFilter(null);
  }

  function exportCSV() {
    const header = 'Projeto,Descrição,Categoria,Fornecedor,Status,Valor,Data\n';
    const rows = filteredCosts.map((c) => {
      const proj = projects.find((p) => p.id === c.projectId);
      return `"${proj?.name || ''}","${c.description}","${costCategoryLabel[c.category]}","${c.vendor || ''}","${c.status}","${c.amount}","${c.date}"`;
    }).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `custos-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-5 md:p-7 space-y-6">
      <PageHero title="Custos e Compras" subtitle="Controle financeiro consolidado">
        {costs.length > 0 && (
          <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={exportCSV}>
            Exportar CSV
          </Button>
        )}
      </PageHero>

      {/* ── Hero KPIs ── */}
      {costs.length > 0 && (
        <div className="panel mb-6">
          <div className="p-4 md:p-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-4">
              {[
                { label: 'Total Geral', value: globalTotal, className: 'text-foreground' },
                { label: 'Pendente', value: globalPending, dot: statusDot.pending },
                { label: 'Aprovado', value: globalApproved, dot: statusDot.approved },
                { label: 'Pago', value: globalPaid, dot: statusDot.paid },
              ].map((kpi) => (
                <div key={kpi.label}>
                  <div className="flex items-center gap-1.5 mb-1">
                    {kpi.dot && <span className={`h-2 w-2 rounded-full ${kpi.dot}`} />}
                    <p className="text-[10px] md:text-xs font-medium uppercase tracking-wider text-muted-foreground">{kpi.label}</p>
                  </div>
                  <p className={`font-mono-data text-lg md:text-xl font-semibold ${kpi.className || 'text-foreground'}`}>
                    {formatCurrency(kpi.value)}
                  </p>
                </div>
              ))}
            </div>
            {/* Stacked bar */}
            {globalTotal > 0 && (
              <div className="h-2 rounded-full bg-secondary overflow-hidden flex">
                <div className="bg-[hsl(var(--status-success))] transition-all" style={{ width: `${paidPct}%` }} />
                <div className="bg-[hsl(var(--status-info))] transition-all" style={{ width: `${approvedPct}%` }} />
                <div className="bg-[hsl(var(--status-warning))] transition-all" style={{ width: `${pendingPct}%` }} />
              </div>
            )}
            <p className="text-[10px] text-muted-foreground mt-2">
              {costs.length} {costs.length === 1 ? 'custo' : 'custos'} em {projects.filter(p => costs.some(c => c.projectId === p.id)).length} {projects.filter(p => costs.some(c => c.projectId === p.id)).length === 1 ? 'projeto' : 'projetos'}
            </p>
          </div>
        </div>
      )}

      {/* ── Filters bar ── */}
      {costs.length > 0 && (
        <div className="mb-5 space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[220px] max-w-[400px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar custo ou fornecedor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-10 text-sm border-border/80 bg-background"
              />
            </div>
            <Select value={projectFilter || '__all__'} onValueChange={(v) => setProjectFilter(v === '__all__' ? null : v)}>
              <SelectTrigger className="w-[220px] h-10 text-sm">
                <SelectValue placeholder="Todos os projetos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Todos os projetos</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasFilters && (
              <span className="text-xs text-muted-foreground">
                {totalFilteredCosts} {totalFilteredCosts === 1 ? 'custo' : 'custos'} em {totalProjectsWithCosts} {totalProjectsWithCosts === 1 ? 'projeto' : 'projetos'}
              </span>
            )}
          </div>

          {/* Chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mr-1">Status:</span>
            {statusOptions.map((opt) => (
              <Badge
                key={opt.value}
                variant={statusFilter === opt.value ? 'default' : 'outline'}
                className="cursor-pointer select-none transition-colors text-[11px] px-2.5 py-0.5"
                onClick={() => setStatusFilter((prev) => (prev === opt.value ? null : opt.value))}
              >
                {opt.label}
              </Badge>
            ))}
            <span className="text-border mx-1">|</span>
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mr-1">Categoria:</span>
            {categoryOptions.map((opt) => (
              <Badge
                key={opt.value}
                variant={categoryFilter === opt.value ? 'default' : 'outline'}
                className="cursor-pointer select-none transition-colors text-[11px] px-2.5 py-0.5"
                onClick={() => setCategoryFilter((prev) => (prev === opt.value ? null : opt.value))}
              >
                {opt.label}
              </Badge>
            ))}
            {hasFilters && (
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground gap-1 h-7 ml-1" onClick={clearFilters}>
                <X className="h-3 w-3" /> Limpar
              </Button>
            )}
          </div>
        </div>
      )}

      {/* ── Content ── */}
      {projectsWithCosts.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title={hasFilters ? 'Nenhum custo encontrado' : 'Nenhum custo registrado'}
          description={hasFilters ? 'Tente alterar os filtros ou a busca.' : 'Os custos aparecerão aqui quando forem adicionados aos projetos.'}
          actionLabel={hasFilters ? 'Limpar filtros' : 'Ver projetos'}
          onAction={hasFilters ? clearFilters : () => navigate('/internal/projects')}
        />
      ) : (
        <div className="space-y-5">
          {projectsWithCosts.map(({ project, costs: projectCosts, pending, approved, paid, total, budgetPct }) => (
            <div key={project.id} className="panel overflow-hidden">
              {/* Project header — clickable to toggle */}
              <button
                onClick={() => toggleProject(project.id)}
                className="w-full px-4 md:px-5 pt-4 md:pt-5 pb-3 border-b border-border text-left hover:bg-accent/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform ${expandedProjects.has(project.id) ? '' : '-rotate-90'}`} />
                    <div className="min-w-0">
                      <span className="font-display text-sm font-semibold text-foreground truncate block">{project.name}</span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {projectCosts.length} {projectCosts.length === 1 ? 'item' : 'itens'} · Orçamento: {formatCurrency(project.budget)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-3">
                    <div>
                      <p className={`font-mono-data text-sm font-semibold ${budgetColor(budgetPct)}`}>
                        {budgetPct.toFixed(0)}%
                      </p>
                      <p className="text-[10px] text-muted-foreground">do orçamento</p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/internal/projects/${project.id}`); }}
                      className="p-1.5 rounded-md hover:bg-accent"
                    >
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </div>
                {/* Budget progress */}
                <Progress value={Math.min(budgetPct, 100)} className={`h-1.5 bg-secondary ${budgetBarClass(budgetPct)}`} />
                {/* Mini summary */}
                <div className="flex items-center gap-4 md:gap-6 mt-3">
                  {[
                    { label: 'Pendente', value: pending, dot: statusDot.pending },
                    { label: 'Aprovado', value: approved, dot: statusDot.approved },
                    { label: 'Pago', value: paid, dot: statusDot.paid },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                      <span className="text-[10px] text-muted-foreground">{item.label}</span>
                      <span className="font-mono-data text-xs font-medium text-foreground">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </button>

              {/* Collapsible cost rows */}
              {expandedProjects.has(project.id) && (
                <>
                  {projectCosts.length === 0 ? (
                    <div className="px-4 md:px-5 py-6 text-center">
                      <p className="text-sm text-muted-foreground">Nenhum custo registrado neste projeto</p>
                    </div>
                  ) : isMobile ? (
                    <div className="divide-y divide-border">
                      {projectCosts.map((cost) => (
                        <div key={cost.id} className="px-4 py-3.5 active:bg-accent/30 transition-colors" onClick={() => setEditingCost(cost)}>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <p className="text-sm font-medium text-foreground flex-1 leading-snug">{cost.description}</p>
                            <p className="font-mono-data text-sm font-semibold text-foreground shrink-0">
                              {formatCurrency(cost.amount)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border ${statusColor[cost.status]}`}>
                              {statusOptions.find(o => o.value === cost.status)?.label}
                            </span>
                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${categoryColor[cost.category]}`}>
                              {costCategoryLabel[cost.category]}
                            </span>
                            {cost.vendor && <span className="text-[10px] text-muted-foreground">· {cost.vendor}</span>}
                            <span className="font-mono-data text-[10px] text-muted-foreground ml-auto">
                              {format(new Date(cost.date), 'dd/MM/yy')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <DataTable
                      columns={columns}
                      data={projectCosts}
                      pageSize={10}
                      onRowClick={(cost) => setEditingCost(cost)}
                      emptyMessage="Nenhum custo neste projeto."
                    />
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <EditCostDialog cost={editingCost} open={!!editingCost} onOpenChange={(open) => !open && setEditingCost(null)} />
    </div>
  );
};

export default InternalCosts;
