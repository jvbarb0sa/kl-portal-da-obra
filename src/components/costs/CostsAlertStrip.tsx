import { useMemo } from 'react';
import { AlertTriangle, Clock, TrendingUp, X } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Cost } from '@/types';

interface CostsAlertStripProps {
  costs: Cost[];
  onFilterStatus?: (status: 'pending') => void;
  onFilterAnomaly?: (id: string) => void;
  onDismiss?: () => void;
  dismissed?: boolean;
}

/**
 * Conditional alert strip — only renders when something deserves attention.
 * Hierarchy: critical (overdue pending) > warning (anomaly) > info (trend).
 */
export function CostsAlertStrip({ costs, onFilterStatus, dismissed }: CostsAlertStripProps) {
  const { oldPendingCount, oldPendingTotal, anomalyCount, monthDeltaPct } = useMemo(() => {
    const now = Date.now();
    const pendings = costs.filter(c => c.status === 'pending');
    const oldPendings = pendings.filter(c => (now - new Date(c.date).getTime()) / 86400000 > 15);

    const byCat: Record<string, number[]> = {};
    for (const c of costs) (byCat[c.category] ||= []).push(c.amount);
    const avgs: Record<string, number> = {};
    for (const [k, v] of Object.entries(byCat)) avgs[k] = v.reduce((s, a) => s + a, 0) / v.length;
    const anomalies = costs.filter(c => avgs[c.category] > 0 && (byCat[c.category]?.length ?? 0) >= 3 && c.amount > avgs[c.category] * 2);

    // Month-over-month delta
    const d = new Date();
    const thisMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const prev = new Date(d.getFullYear(), d.getMonth() - 1, 1);
    const prevMonth = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
    const sumOf = (m: string) => costs.filter(c => c.date.slice(0, 7) === m).reduce((s, c) => s + c.amount, 0);
    const cur = sumOf(thisMonth);
    const old = sumOf(prevMonth);
    const delta = old > 0 ? Math.round(((cur - old) / old) * 100) : null;

    return {
      oldPendingCount: oldPendings.length,
      oldPendingTotal: oldPendings.reduce((s, c) => s + c.amount, 0),
      anomalyCount: anomalies.length,
      monthDeltaPct: delta,
    };
  }, [costs]);

  if (dismissed) return null;

  // Pick the single most urgent alert to surface
  if (oldPendingCount > 0) {
    return (
      <button
        type="button"
        onClick={() => onFilterStatus?.('pending')}
        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-[6px] border border-[hsl(var(--status-error)/0.25)] bg-[hsl(var(--status-error)/0.06)] hover:bg-[hsl(var(--status-error)/0.10)] transition-[background-color] duration-[120ms] ease-out text-left group"
      >
        <AlertTriangle className="h-4 w-4 text-[hsl(var(--status-error))] shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-foreground">
            {oldPendingCount} {oldPendingCount === 1 ? 'custo pendente há +15 dias' : 'custos pendentes há +15 dias'} — <span className="font-mono-data">{formatCurrency(oldPendingTotal)}</span>
          </p>
          <p className="text-[10.5px] text-muted-foreground">Filtre pendentes para revisar</p>
        </div>
        <span className="text-[10px] font-medium text-[hsl(var(--status-error))] opacity-0 group-hover:opacity-100 transition-opacity">Filtrar →</span>
      </button>
    );
  }

  if (anomalyCount > 0) {
    return (
      <div className="w-full flex items-center gap-3 px-4 py-2.5 rounded-[6px] border border-[hsl(var(--status-warning)/0.25)] bg-[hsl(var(--status-warning)/0.06)]">
        <TrendingUp className="h-4 w-4 text-[hsl(var(--status-warning))] shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-foreground">
            {anomalyCount} {anomalyCount === 1 ? 'custo' : 'custos'} acima de 2x a média da categoria
          </p>
          <p className="text-[10.5px] text-muted-foreground">Veja a coluna "Anomalia" na tabela</p>
        </div>
      </div>
    );
  }

  if (monthDeltaPct != null && monthDeltaPct >= 30) {
    return (
      <div className="w-full flex items-center gap-3 px-4 py-2.5 rounded-[6px] border border-[hsl(var(--status-warning)/0.20)] bg-[hsl(var(--status-warning)/0.05)]">
        <Clock className="h-4 w-4 text-[hsl(var(--status-warning))] shrink-0" />
        <p className="flex-1 text-[12px] text-foreground">
          Gasto deste mês <span className="font-semibold">+{monthDeltaPct}%</span> em relação ao mês anterior.
        </p>
      </div>
    );
  }

  return null;
}
