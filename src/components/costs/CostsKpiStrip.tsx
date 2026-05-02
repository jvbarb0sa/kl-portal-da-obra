import { useMemo } from 'react';
import { formatCurrency } from '@/lib/utils';
import { useCountUp } from '@/hooks/useCountUp';
import { Sparkline } from '@/components/dashboard/Sparkline';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { subMonths, format, parseISO, startOfMonth } from 'date-fns';
import type { Cost, CostStatus } from '@/types';

const statusDot: Record<CostStatus, string> = {
  pending: 'bg-[hsl(var(--status-warning))]',
  approved: 'bg-[hsl(var(--status-info))]',
  paid: 'bg-[hsl(var(--status-success))]',
};

interface KpiCellProps {
  label: string;
  value: number;
  dot?: string;
  sparkData?: number[];
  delta?: number | null;
  active?: boolean;
  onClick?: () => void;
  hint?: string;
}

function KpiCell({ label, value, dot, sparkData, delta, active, onClick, hint }: KpiCellProps) {
  const animated = useCountUp(Math.round(value), 700);
  const interactive = !!onClick;
  return (
    <button
      type="button"
      disabled={!interactive}
      onClick={onClick}
      className={`text-left p-3.5 rounded-[6px] border transition-[border-color,background-color] duration-[120ms] ease-out ${
        active
          ? 'border-foreground/40 bg-muted/40'
          : interactive
            ? 'border-border hover:border-border/80 hover:bg-muted/40 cursor-pointer'
            : 'border-border'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {dot && <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dot}`} />}
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground truncate">{label}</p>
        </div>
        {delta != null && delta !== 0 && (
          <span className={`inline-flex items-center gap-0.5 text-[9px] font-semibold rounded-full px-1.5 py-0.5 ${
            delta > 0
              ? 'text-[hsl(var(--status-error))] bg-[hsl(var(--status-error)/0.08)]'
              : 'text-[hsl(var(--status-success))] bg-[hsl(var(--status-success)/0.08)]'
          }`}>
            {delta > 0 ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
            {delta > 0 ? '+' : ''}{delta}%
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-2">
        <p className="font-mono-data text-[18px] leading-none font-semibold text-foreground">
          {formatCurrency(animated)}
        </p>
        {sparkData && sparkData.length >= 2 && (
          <Sparkline data={sparkData} width={48} height={18} />
        )}
      </div>
      {hint && <p className="text-[10px] text-muted-foreground mt-1">{hint}</p>}
    </button>
  );
}

interface CostsKpiStripProps {
  /** All filtered costs, used for the KPI values (contextual to current filters). */
  costs: Cost[];
  /** Total cost universe, used to compute the monthly sparkline (stable). */
  allCosts: Cost[];
  statusFilter: CostStatus | null;
  onToggleStatus: (s: CostStatus) => void;
  totalLabel?: string;
  totalHint?: string;
}

export function CostsKpiStrip({
  costs, allCosts, statusFilter, onToggleStatus, totalLabel = 'Total no filtro', totalHint,
}: CostsKpiStripProps) {
  const totals = useMemo(() => {
    const pending = costs.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
    const approved = costs.filter(c => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
    const paid = costs.filter(c => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
    return { pending, approved, paid, total: pending + approved + paid };
  }, [costs]);

  const { monthlyData, monthDelta } = useMemo(() => {
    const now = new Date();
    const months: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(now, i));
      const key = format(monthStart, 'yyyy-MM');
      const total = allCosts
        .filter(c => format(parseISO(c.date), 'yyyy-MM') === key)
        .reduce((s, c) => s + c.amount, 0);
      months.push(total);
    }
    const cur = months[months.length - 1];
    const prev = months[months.length - 2];
    const d = prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null;
    return { monthlyData: months, monthDelta: d };
  }, [allCosts]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
      <KpiCell
        label={totalLabel}
        value={totals.total}
        sparkData={monthlyData}
        delta={monthDelta}
        hint={totalHint}
      />
      <KpiCell
        label="Pendente"
        value={totals.pending}
        dot={statusDot.pending}
        active={statusFilter === 'pending'}
        onClick={() => onToggleStatus('pending')}
      />
      <KpiCell
        label="Aprovado"
        value={totals.approved}
        dot={statusDot.approved}
        active={statusFilter === 'approved'}
        onClick={() => onToggleStatus('approved')}
      />
      <KpiCell
        label="Pago"
        value={totals.paid}
        dot={statusDot.paid}
        active={statusFilter === 'paid'}
        onClick={() => onToggleStatus('paid')}
      />
    </div>
  );
}
