import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { RadialGauge } from '@/components/dashboard/RadialGauge';
import { CostStatusSelect } from '@/components/CostStatusSelect';
import { DataTable, type ColumnDef } from '@/components/ui/data-table';
import type { Cost, CostCategory, CostStatus } from '@/types';
import type { Project } from '@/types';
import { ChevronDown, ChevronRight, Pencil, Lightbulb } from 'lucide-react';

const costCategoryLabel: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subcontrato',
  other: 'Outro',
};

const categoryColor: Record<CostCategory, string> = {
  material: 'bg-[hsl(var(--chart-1)/0.1)] text-[hsl(var(--chart-1))]',
  labor: 'bg-[hsl(var(--chart-2)/0.1)] text-[hsl(var(--chart-2))]',
  equipment: 'bg-[hsl(var(--chart-4)/0.1)] text-[hsl(var(--chart-4))]',
  subcontract: 'bg-[hsl(var(--chart-3)/0.1)] text-[hsl(var(--chart-3))]',
  other: 'bg-secondary text-muted-foreground',
};

const statusColor: Record<CostStatus, string> = {
  pending: 'bg-[hsl(var(--status-warning)/0.12)] text-[hsl(var(--status-warning))] border-[hsl(var(--status-warning)/0.2)]',
  approved: 'bg-[hsl(var(--status-info)/0.12)] text-[hsl(var(--status-info))] border-[hsl(var(--status-info)/0.2)]',
  paid: 'bg-[hsl(var(--status-success)/0.12)] text-[hsl(var(--status-success))] border-[hsl(var(--status-success)/0.2)]',
};

const statusDot: Record<CostStatus, string> = {
  pending: 'bg-[hsl(var(--status-warning))]',
  approved: 'bg-[hsl(var(--status-info))]',
  paid: 'bg-[hsl(var(--status-success))]',
};

const statusLabels: Record<CostStatus, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  paid: 'Pago',
};

/* ── Insight generator ── */
function getCostInsight(costs: Cost[]): string | null {
  if (costs.length === 0) return null;

  const total = costs.reduce((s, c) => s + c.amount, 0);

  // Category dominance
  const byCategory: Record<string, number> = {};
  for (const c of costs) byCategory[c.category] = (byCategory[c.category] || 0) + c.amount;
  const sorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a);
  if (sorted.length > 0) {
    const [topCat, topVal] = sorted[0];
    const pct = Math.round((topVal / total) * 100);
    if (pct >= 60) {
      return `${costCategoryLabel[topCat]} representa ${pct}% dos custos`;
    }
  }

  // Pending items aging
  const pendingCosts = costs.filter(c => c.status === 'pending');
  if (pendingCosts.length >= 3) {
    const now = new Date();
    const oldPending = pendingCosts.filter(c => {
      const d = new Date(c.date);
      return (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24) > 15;
    });
    if (oldPending.length > 0) {
      return `${oldPending.length} ${oldPending.length === 1 ? 'item pendente' : 'itens pendentes'} há +15 dias`;
    }
  }

  // High vendor concentration
  const byVendor: Record<string, number> = {};
  for (const c of costs) {
    const v = c.vendor?.trim() || '';
    if (v) byVendor[v] = (byVendor[v] || 0) + c.amount;
  }
  const topVendor = Object.entries(byVendor).sort(([, a], [, b]) => b - a)[0];
  if (topVendor) {
    const vendorPct = Math.round((topVendor[1] / total) * 100);
    if (vendorPct >= 50) {
      return `${topVendor[0]} concentra ${vendorPct}% do gasto`;
    }
  }

  return null;
}

/* ── Cost columns ── */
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

/* ── Accordion item ── */
interface ProjectCostAccordionProps {
  project: Project;
  costs: Cost[];
  pending: number;
  approved: number;
  paid: number;
  total: number;
  budgetPct: number;
  isExpanded: boolean;
  onToggle: () => void;
  onEditCost: (cost: Cost) => void;
  isMobile: boolean;
  index: number;
}

export function ProjectCostAccordion({
  project, costs: projectCosts, pending, approved, paid, total, budgetPct,
  isExpanded, onToggle, onEditCost, isMobile, index,
}: ProjectCostAccordionProps) {
  const navigate = useNavigate();
  const columns = useCostColumns(onEditCost);
  const insight = getCostInsight(projectCosts);
  const gaugeTone = budgetPct >= 80 ? 'danger' : budgetPct >= 50 ? 'warning' : 'default';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="panel overflow-hidden"
    >
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full px-4 md:px-5 pt-4 md:pt-5 pb-3 border-b border-border text-left hover:bg-accent/30 transition-colors"
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isExpanded ? '' : '-rotate-90'}`} />
            <div className="min-w-0 flex-1">
              <span className="font-display text-sm font-semibold text-foreground truncate block">{project.name}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-xs text-muted-foreground">
                  {projectCosts.length} {projectCosts.length === 1 ? 'item' : 'itens'} · Orçamento: {formatCurrency(project.budget)}
                </p>
                {insight && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-primary/80 bg-primary/5 rounded-full px-2 py-0.5">
                    <Lightbulb className="h-2.5 w-2.5" />
                    {insight}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Radial gauge replaces simple progress bar */}
            <RadialGauge value={Math.min(budgetPct, 100)} size={48} strokeWidth={4} tone={gaugeTone} />
            <button
              onClick={(e) => { e.stopPropagation(); navigate(`/internal/projects/${project.id}`); }}
              className="p-1.5 rounded-md hover:bg-accent"
            >
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Mini summary */}
        <div className="flex items-center gap-4 md:gap-6">
          {([
            { label: 'Pendente', value: pending, dot: statusDot.pending },
            { label: 'Aprovado', value: approved, dot: statusDot.approved },
            { label: 'Pago', value: paid, dot: statusDot.paid },
          ] as const).map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
              <span className="text-[10px] text-muted-foreground">{item.label}</span>
              <span className="font-mono-data text-xs font-medium text-foreground">{formatCurrency(item.value)}</span>
            </div>
          ))}
        </div>
      </button>

      {/* Animated content */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ overflow: 'hidden' }}
          >
            {projectCosts.length === 0 ? (
              <div className="px-4 md:px-5 py-6 text-center">
                <p className="text-sm text-muted-foreground">Nenhum custo registrado neste projeto</p>
              </div>
            ) : isMobile ? (
              <div className="divide-y divide-border">
                {projectCosts.map((cost) => (
                  <div key={cost.id} className="px-4 py-3.5 active:bg-accent/30 transition-colors" onClick={() => onEditCost(cost)}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-medium text-foreground flex-1 leading-snug">{cost.description}</p>
                      <p className="font-mono-data text-sm font-semibold text-foreground shrink-0">
                        {formatCurrency(cost.amount)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border ${statusColor[cost.status]}`}>
                        {statusLabels[cost.status]}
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
                onRowClick={(cost) => onEditCost(cost)}
                emptyMessage="Nenhum custo neste projeto."
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
