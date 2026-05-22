import { useMemo, useRef } from 'react';
import { format, parseISO, startOfMonth, eachMonthOfInterval, isBefore, isAfter } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { ChartExportButton } from './ChartExportButton';
import { TrendingUp } from 'lucide-react';
import type { Cost, Project } from '@/types';

interface FinancialChartProps {
  costs: Cost[];
  totalBudget: number;
  projects: Project[];
}

interface FinancialChartPoint {
  month: string;
  realizado: number;
  planejado: number;
  orcamento: number;
}

interface ChartPayload<TPayload = unknown> {
  dataKey?: string;
  value?: number;
  color?: string;
  payload?: TPayload;
}

interface TooltipContentProps<TPayload = unknown> {
  active?: boolean;
  payload?: ChartPayload<TPayload>[];
  label?: string;
}

export function FinancialChart({ costs, totalBudget, projects }: FinancialChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  const { chartData, totalSpent, budgetPct, todayLabel } = useMemo(() => {
    if (costs.length === 0) return { chartData: [], totalSpent: 0, budgetPct: 0, todayLabel: '' };

    const sorted = [...costs].sort((a, b) => a.date.localeCompare(b.date));
    const allDates = [
      ...projects.map((p) => p.startDate),
      ...projects.map((p) => p.deadline),
      ...sorted.map((c) => c.date),
    ].filter(Boolean).sort();

    if (allDates.length === 0) return { chartData: [], totalSpent: 0, budgetPct: 0, todayLabel: '' };

    const startDate = startOfMonth(parseISO(allDates[0]));
    const endDate = parseISO(allDates[allDates.length - 1]);
    const months = eachMonthOfInterval({ start: startDate, end: endDate });
    const monthCount = months.length;

    const now = new Date();
    const currentLabel = format(startOfMonth(now), 'MMM yy', { locale: ptBR });

    let cumulative = 0;
    const data: FinancialChartPoint[] = months.map((month, idx) => {
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
      const monthCosts = sorted.filter((c) => {
        const costDate = parseISO(c.date);
        return !isAfter(costDate, monthEnd) && !isBefore(costDate, month);
      });
      cumulative += monthCosts.reduce((s, c) => s + c.amount, 0);

      const planejado = monthCount > 1
        ? (totalBudget / (monthCount - 1)) * idx
        : totalBudget;

      return {
        month: format(month, 'MMM yy', { locale: ptBR }),
        realizado: cumulative,
        planejado: Math.round(Math.min(planejado, totalBudget)),
        orcamento: totalBudget,
      };
    });

    const spent = cumulative;
    const pct = totalBudget > 0 ? Math.round((spent / totalBudget) * 100) : 0;

    return { chartData: data, totalSpent: spent, budgetPct: pct, todayLabel: currentLabel };
  }, [costs, totalBudget, projects]);

  if (chartData.length < 2) return null;

  const CustomTooltip = ({ active, payload, label }: TooltipContentProps<FinancialChartPoint>) => {
    if (!active || !payload?.length) return null;
    const realizado = payload.find((p) => p.dataKey === 'realizado')?.value ?? 0;
    const planejado = payload.find((p) => p.dataKey === 'planejado')?.value ?? 0;
    const pct = totalBudget > 0 ? Math.round((realizado / totalBudget) * 100) : 0;
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg px-4 py-3 min-w-[180px]">
        <p className="text-[11px] font-semibold text-foreground mb-2 capitalize">{label}</p>
        <div className="space-y-1.5">
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-[hsl(var(--navy))]" />
            Realizado: <span className="font-semibold text-foreground">{formatCurrency(realizado)}</span>
          </p>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400" />
            Planejado: <span className="font-semibold text-foreground">{formatCurrency(planejado)}</span>
          </p>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <span className="inline-block w-2 h-[1.5px] bg-muted-foreground/40" />
            Orçamento: <span className="font-semibold text-foreground">{formatCurrency(totalBudget)}</span>
          </p>
        </div>
        <div className="mt-2 pt-2 border-t border-border">
          <p className="text-[10px] font-semibold text-muted-foreground">
            {pct}% do orçamento consumido
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="panel overflow-hidden mb-7" ref={chartRef}>
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <TrendingUp className="h-3.5 w-3.5 text-foreground/40" />
          <h2 className="text-[14px] font-semibold text-foreground">Evolução Financeira</h2>
        </div>
        <div className="flex items-center gap-4">
          {/* Summary KPIs */}
          <div className="hidden sm:flex items-center gap-3 mr-2">
            <span className="text-[11px] text-muted-foreground">
              Realizado: <span className="font-semibold text-foreground">{formatCurrency(totalSpent)}</span>
            </span>
            <span className={`text-[11px] font-semibold ${budgetPct > 90 ? 'text-destructive' : budgetPct > 70 ? 'text-amber-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {budgetPct}%
            </span>
          </div>
          {/* Legend */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'hsl(var(--navy))' }} />
              <span className="text-[10px] font-semibold" style={{ color: 'hsl(var(--navy))' }}>Realizado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">Planejado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-[1.5px] bg-muted-foreground/30" />
              <span className="text-[10px] text-muted-foreground/70 font-medium">Orçamento</span>
            </div>
          </div>
          <ChartExportButton chartRef={chartRef} filename="evolucao-financeira" title="Evolução Financeira" />
        </div>
      </div>
      <div className="px-2 pt-4 pb-2">
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="fillRealizado" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--navy))" stopOpacity={0.25} />
                <stop offset="100%" stopColor="hsl(var(--navy))" stopOpacity={0.06} />
              </linearGradient>
              <linearGradient id="fillPlanejado" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', opacity: 0.6 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', opacity: 0.6 }}
              tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)}
              width={50}
            />
            <Tooltip content={<CustomTooltip />} />
            {/* Today marker */}
            {todayLabel && (
              <ReferenceLine
                x={todayLabel}
                stroke="hsl(var(--foreground))"
                strokeDasharray="4 4"
                strokeOpacity={0.2}
                strokeWidth={2}
                label={{ value: 'Hoje', position: 'top', fontSize: 9, fill: 'hsl(var(--muted-foreground))', opacity: 0.6 }}
              />
            )}
            {/* Budget ceiling */}
            <ReferenceLine
              y={totalBudget}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="6 4"
              strokeOpacity={0.3}
              strokeWidth={2}
            />
            {/* Planned curve */}
            <Area
              type="natural"
              dataKey="planejado"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="4 3"
              strokeOpacity={0.6}
              fill="url(#fillPlanejado)"
              dot={false}
              activeDot={false}
            />
            {/* Actual curve */}
            <Area
              type="natural"
              dataKey="realizado"
              stroke="hsl(var(--navy))"
              strokeWidth={2}
              fill="url(#fillRealizado)"
              dot={{ r: 2, fill: 'hsl(var(--navy))', strokeWidth: 0 }}
              activeDot={{ r: 5, stroke: 'hsl(var(--navy))', strokeWidth: 2, fill: 'hsl(var(--card))' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
