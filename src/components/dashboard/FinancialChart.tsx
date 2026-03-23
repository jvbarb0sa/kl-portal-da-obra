import { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { format, parseISO, startOfMonth, eachMonthOfInterval, isBefore, isAfter } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface FinancialChartProps {
  costs: any[];
  totalBudget: number;
  projects: any[];
}

export function FinancialChart({ costs, totalBudget, projects }: FinancialChartProps) {
  const chartData = useMemo(() => {
    if (costs.length === 0) return [];

    const sorted = [...costs].sort((a, b) => a.date.localeCompare(b.date));
    const allDates = [
      ...projects.map((p: any) => p.startDate),
      ...projects.map((p: any) => p.deadline),
      ...sorted.map((c: any) => c.date),
    ].filter(Boolean).sort();

    if (allDates.length === 0) return [];

    const startDate = startOfMonth(parseISO(allDates[0]));
    const endDate = parseISO(allDates[allDates.length - 1]);
    const months = eachMonthOfInterval({ start: startDate, end: endDate });

    let cumulative = 0;
    return months.map((month) => {
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
      const monthCosts = sorted.filter((c: any) => {
        const costDate = parseISO(c.date);
        return !isAfter(costDate, monthEnd) && !isBefore(costDate, month);
      });
      cumulative += monthCosts.reduce((s: number, c: any) => s + c.amount, 0);

      return {
        month: format(month, 'MMM yy', { locale: ptBR }),
        realizado: cumulative,
        orcamento: totalBudget,
      };
    });
  }, [costs, totalBudget, projects]);

  if (chartData.length < 2) return null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg px-4 py-3">
        <p className="text-[11px] font-semibold text-foreground mb-1.5 capitalize">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.name} className="text-[11px] text-muted-foreground">
            <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: entry.color }} />
            {entry.name === 'realizado' ? 'Realizado' : 'Orçamento'}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="panel overflow-hidden mb-7">
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <TrendingUp className="h-3.5 w-3.5 text-foreground/40" />
          <h2 className="text-[14px] font-bold text-foreground">Evolução Financeira</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[hsl(var(--navy))]" />
            <span className="text-[10px] text-muted-foreground/70 font-medium">Realizado</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-[1.5px] bg-muted-foreground/30" />
            <span className="text-[10px] text-muted-foreground/70 font-medium">Orçamento</span>
          </div>
        </div>
      </div>
      <div className="px-2 pt-4 pb-2">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="fillRealizado" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--navy))" stopOpacity={0.15} />
                <stop offset="100%" stopColor="hsl(var(--navy))" stopOpacity={0.02} />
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
            <ReferenceLine
              y={totalBudget}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="6 4"
              strokeOpacity={0.3}
              strokeWidth={1.5}
            />
            <Area
              type="monotone"
              dataKey="realizado"
              stroke="hsl(var(--navy))"
              strokeWidth={2}
              fill="url(#fillRealizado)"
              dot={false}
              activeDot={{ r: 4, stroke: 'hsl(var(--navy))', strokeWidth: 2, fill: 'hsl(var(--card))' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
