import { useState } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { EmptyState } from '@/components/EmptyState';
import { useIsMobile } from '@/hooks/use-mobile';
import { format } from 'date-fns';
import { DollarSign, Filter, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EditCostDialog } from '@/components/EditCostDialog';
import { CostStatusSelect } from '@/components/CostStatusSelect';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Cost, CostCategory, CostStatus } from '@/types';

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

const InternalCosts = () => {
  const { projects, costs } = useProjectStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [editingCost, setEditingCost] = useState<Cost | null>(null);
  const [statusFilter, setStatusFilter] = useState<CostStatus | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CostCategory | null>(null);

  const hasFilters = statusFilter !== null || categoryFilter !== null;

  const filteredCosts = costs.filter((c) => {
    if (statusFilter && c.status !== statusFilter) return false;
    if (categoryFilter && c.category !== categoryFilter) return false;
    return true;
  });

  const projectsWithCosts = projects
    .map((project) => {
      const projectCosts = filteredCosts.filter((c) => c.projectId === project.id);
      if (projectCosts.length === 0) return null;
      const pending = projectCosts.filter((c) => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
      const approved = projectCosts.filter((c) => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
      const paid = projectCosts.filter((c) => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
      return { project, costs: projectCosts, pending, approved, paid, total: pending + approved + paid };
    })
    .filter(Boolean) as Array<{
      project: typeof projects[number];
      costs: typeof costs;
      pending: number;
      approved: number;
      paid: number;
      total: number;
    }>;

  function toggleStatus(value: CostStatus) {
    setStatusFilter((prev) => (prev === value ? null : value));
  }

  function toggleCategory(value: CostCategory) {
    setCategoryFilter((prev) => (prev === value ? null : value));
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Custos e Compras</h1>
        <p className="text-sm text-muted-foreground mt-1">Controle financeiro por obra</p>
      </div>

      {/* Filters */}
      <div className="mb-5 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider mr-1">Status:</span>
          {statusOptions.map((opt) => (
            <Badge
              key={opt.value}
              variant={statusFilter === opt.value ? 'default' : 'outline'}
              className="cursor-pointer select-none transition-colors text-xs"
              onClick={() => toggleStatus(opt.value)}
            >
              {opt.label}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider mr-1">Categoria:</span>
          {categoryOptions.map((opt) => (
            <Badge
              key={opt.value}
              variant={categoryFilter === opt.value ? 'default' : 'outline'}
              className="cursor-pointer select-none transition-colors text-xs"
              onClick={() => toggleCategory(opt.value)}
            >
              {opt.label}
            </Badge>
          ))}
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground gap-1.5"
            onClick={() => { setStatusFilter(null); setCategoryFilter(null); }}
          >
            <X className="h-3 w-3" /> Limpar filtros
          </Button>
        )}
      </div>

      {projectsWithCosts.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title={hasFilters ? 'Nenhum custo encontrado' : 'Nenhum custo registrado'}
          description={hasFilters ? 'Tente alterar os filtros selecionados.' : 'Os custos aparecerão aqui quando forem adicionados aos projetos.'}
          actionLabel={hasFilters ? 'Limpar filtros' : 'Ver projetos'}
          onAction={hasFilters ? () => { setStatusFilter(null); setCategoryFilter(null); } : () => navigate('/internal/projects')}
        />
      ) : (
        <div className="space-y-6 md:space-y-8">
          {projectsWithCosts.map(({ project, costs: projectCosts, pending, approved, paid, total }) => (
            <div key={project.id} className="panel">
              {/* Project header */}
              <div className="px-4 md:px-5 pt-4 md:pt-5 pb-3 md:pb-4 border-b border-border">
                <div className="flex items-baseline justify-between">
                  <div>
                    <h2 className="font-display text-base font-semibold text-foreground">{project.name}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Orçamento: {formatCurrency(project.budget)} · Gasto: {formatCurrency(total)}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {projectCosts.length} {projectCosts.length === 1 ? 'item' : 'itens'}
                  </span>
                </div>
              </div>

              {/* Mini summary */}
              <div className="grid grid-cols-3 gap-3 md:gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-border">
                {[
                  { label: 'Pendente', value: pending, className: 'text-status-cooling' },
                  { label: 'Aprovado', value: approved, className: 'text-status-active' },
                  { label: 'Pago', value: paid, className: 'text-foreground' },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-[10px] md:text-xs font-medium uppercase tracking-wider text-muted-foreground mb-0.5 md:mb-1">{item.label}</p>
                    <p className={`text-base md:text-lg font-display font-semibold ${item.className}`}>
                      {formatCurrency(item.value)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Mobile: Card list */}
              {isMobile ? (
                <div className="divide-y divide-border">
                  {projectCosts.map((cost) => (
                    <div key={cost.id} className="px-4 py-3 cursor-pointer hover:bg-accent/30 transition-colors" onClick={() => setEditingCost(cost)}>
                      <div className="flex items-start justify-between mb-1.5">
                        <p className="text-sm font-medium text-foreground flex-1 mr-2">{cost.description}</p>
                        <p className="font-mono-data text-sm font-semibold text-foreground shrink-0">
                          {formatCurrency(cost.amount)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{costCategoryLabel[cost.category]}</span>
                          {cost.vendor && <span>· {cost.vendor}</span>}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-data text-[10px] text-muted-foreground">
                            {format(new Date(cost.date), 'dd/MM/yy')}
                          </span>
                          <div onClick={(e) => e.stopPropagation()}>
                            <CostStatusSelect costId={cost.id} currentStatus={cost.status} triggerClassName="h-7 w-[110px] text-[10px] px-2 border-0 bg-transparent hover:bg-accent/40" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Desktop: Table */
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Descrição</th>
                        <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Categoria</th>
                        <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Fornecedor</th>
                        <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Status</th>
                        <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Valor</th>
                        <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Data</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {projectCosts.map((cost) => (
                        <tr key={cost.id} className="hover:bg-accent/40 transition-colors cursor-pointer" onClick={() => setEditingCost(cost)}>
                          <td className="px-5 py-3 text-sm text-foreground">{cost.description}</td>
                          <td className="px-5 py-3 text-sm text-muted-foreground">{costCategoryLabel[cost.category]}</td>
                          <td className="px-5 py-3 text-sm text-muted-foreground">{cost.vendor || '—'}</td>
                          <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                            <CostStatusSelect costId={cost.id} currentStatus={cost.status} />
                          </td>
                          <td className="px-5 py-3 text-right font-mono-data text-sm text-foreground">
                            {formatCurrency(cost.amount)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono-data text-sm text-muted-foreground">
                            {format(new Date(cost.date), 'dd/MM/yy')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
