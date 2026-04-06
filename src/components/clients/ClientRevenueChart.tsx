import { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { DollarSign } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { ChartExportButton } from '@/components/dashboard/ChartExportButton';
import type { Project } from '@/types';

interface ClientRevenueChartProps {
  clients: { id: string; company: string }[];
  projects: Project[];
}

function getConsumptionColor(pct: number): string {
  if (pct > 90) return 'text-destructive';
  if (pct > 70) return 'text-amber-500';
  return 'text-emerald-600 dark:text-emerald-400';
}

export function ClientRevenueChart({ clients, projects }: ClientRevenueChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  const { data, totalBudget, totalSpent, pct, maxBudget } = useMemo(() => {
    const map: Record<string, { budget: number; spent: number; company: string }> = {};
    projects.forEach(p => {
      if (!map[p.clientId]) {
        const client = clients.find(c => c.id === p.clientId);
        map[p.clientId] = { budget: 0, spent: 0, company: client?.company || '?' };
      }
      map[p.clientId].budget += p.budget;
      map[p.clientId].spent += p.spent;
    });
    const sorted = Object.entries(map)
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.budget - a.budget)
      .slice(0, 8);

    const tb = sorted.reduce((a, c) => a + c.budget, 0);
    const ts = sorted.reduce((a, c) => a + c.spent, 0);
    const mb = Math.max(...sorted.map(d => d.budget), 1);
    return { data: sorted, totalBudget: tb, totalSpent: ts, pct: tb > 0 ? Math.round((ts / tb) * 100) : 0, maxBudget: mb };
  }, [clients, projects]);

  if (data.length === 0) return null;

  return (
    <div className="panel overflow-hidden" ref={chartRef}>
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <DollarSign className="h-3.5 w-3.5 text-foreground/40" />
          <h2 className="text-[14px] font-semibold text-foreground">Orçamento por Empresa</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3">
            <span className="text-[11px] text-muted-foreground">
              Total: <span className="font-semibold text-foreground">{formatCurrency(totalBudget)}</span>
            </span>
            <span className={`text-[11px] font-semibold ${getConsumptionColor(pct)}`}>
              {pct}% utilizado
            </span>
          </div>
          {/* Legend */}
          <div className="hidden md:flex items-center gap-3 ml-1">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-muted-foreground/20" />
              <span className="text-[10px] text-muted-foreground">Orçado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[hsl(var(--navy))]" />
              <span className="text-[10px] text-muted-foreground">Realizado</span>
            </div>
          </div>
          <ChartExportButton chartRef={chartRef} filename="orcamento-empresa" title="Orçamento por Empresa" />
        </div>
      </div>

      {/* Body — custom CSS bars */}
      <div className="px-5 py-4 space-y-1">
        {data.map((item, i) => {
          const spentPct = item.budget > 0 ? Math.round((item.spent / item.budget) * 100) : 0;
          const barWidth = (item.budget / maxBudget) * 100;
          const spentWidth = item.budget > 0 ? (item.spent / item.budget) * 100 : 0;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: i * 0.04 }}
              className="group py-2 rounded-[4px] hover:bg-muted/30 transition-colors duration-150 px-1 -mx-1"
              title={`${item.company}: Orçado ${formatCurrency(item.budget)} · Realizado ${formatCurrency(item.spent)} (${spentPct}%)`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[12px] font-medium text-foreground truncate max-w-[40%]">
                  {item.company}
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] text-muted-foreground/50 hidden sm:inline">
                    {formatCurrency(item.spent)} / {formatCurrency(item.budget)}
                  </span>
                  <span className={`text-[12px] font-semibold font-mono-data tabular-nums min-w-[32px] text-right ${getConsumptionColor(spentPct)}`}>
                    {spentPct}%
                  </span>
                </div>
              </div>
              {/* Progress track */}
              <div className="relative" style={{ width: `${Math.max(barWidth, 8)}%` }}>
                <div className="h-2 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[hsl(var(--navy))] transition-all duration-500"
                    style={{ width: `${Math.min(spentWidth, 100)}%`, opacity: spentPct > 100 ? 1 : 0.7 }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
