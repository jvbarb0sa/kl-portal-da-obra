import { useMemo, useRef } from 'react';
import { format, parseISO, startOfMonth, eachMonthOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import type { Cost } from '@/types';
import { ChartExportButton } from './ChartExportButton';
import { Calendar } from 'lucide-react';

const CATEGORY_LABELS: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subempreitada',
  other: 'Outros',
};

const CATEGORY_COLORS: Record<string, string> = {
  material: 'hsl(var(--chart-1))',
  labor: 'hsl(var(--chart-2))',
  equipment: 'hsl(var(--chart-3))',
  subcontract: 'hsl(var(--chart-4))',
  other: 'hsl(var(--chart-5))',
};

interface MonthlyCostStackedChartProps {
  costs: Cost[];
}

type MonthlyCostPoint = {
  month: string;
} & Record<string, number | string>;

interface ChartPayload {
  dataKey?: string;
  value?: number;
  color?: string;
}

interface TooltipContentProps {
  active?: boolean;
  payload?: ChartPayload[];
  label?: string;
}

export function MonthlyCostStackedChart({ costs }: MonthlyCostStackedChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  const { data, categories } = useMemo(() => {
    if (costs.length === 0) return { data: [], categories: [] };

    const dates = costs.map(c => startOfMonth(parseISO(c.date)));
    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
    const months = eachMonthOfInterval({ start: minDate, end: maxDate });

    const catSet = new Set<string>();
    const grouped: Record<string, Record<string, number>> = {};

    for (const m of months) {
      grouped[format(m, 'yyyy-MM')] = {};
    }

    for (const c of costs) {
      const key = format(startOfMonth(parseISO(c.date)), 'yyyy-MM');
      const cat = c.category || 'other';
      catSet.add(cat);
      if (!grouped[key]) grouped[key] = {};
      grouped[key][cat] = (grouped[key][cat] || 0) + c.amount;
    }

    const categories = Array.from(catSet);
    const data = months.map(m => {
      const key = format(m, 'yyyy-MM');
      const row: MonthlyCostPoint = { month: format(m, 'MMM yy', { locale: ptBR }) };
      for (const cat of categories) {
        row[cat] = grouped[key]?.[cat] || 0;
      }
      return row;
    });

    return { data, categories };
  }, [costs]);

  if (data.length === 0) return null;

  const CustomTooltip = ({ active, payload, label }: TooltipContentProps) => {
    if (!active || !payload?.length) return null;
    const total = payload.reduce((s, p) => s + (p.value || 0), 0);
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg px-4 py-3">
        <p className="text-[11px] font-semibold text-foreground mb-1.5 capitalize">{label}</p>
        {payload.map((entry) => (
          <p key={entry.dataKey} className="text-[11px] text-muted-foreground">
            <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: entry.color }} />
            {CATEGORY_LABELS[entry.dataKey ?? ''] || entry.dataKey}: {formatCurrency(entry.value ?? 0)}
          </p>
        ))}
        <p className="text-[11px] font-semibold text-foreground mt-1.5 pt-1.5 border-t border-border">
          Total: {formatCurrency(total)}
        </p>
      </div>
    );
  };

  return (
    <div ref={chartRef} className="panel overflow-hidden">
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Calendar className="h-3.5 w-3.5 text-foreground/40" />
          <h3 className="text-[13px] font-semibold text-foreground">Evolução Mensal de Custos</h3>
        </div>
        <ChartExportButton chartRef={chartRef} filename="custos-mensais" title="Evolução Mensal de Custos" />
      </div>
      <div className="px-2 pt-4 pb-2">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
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
            {categories.map(cat => (
              <Bar
                key={cat}
                dataKey={cat}
                stackId="costs"
                fill={CATEGORY_COLORS[cat] || 'hsl(var(--muted-foreground))'}
                radius={categories.indexOf(cat) === categories.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
                maxBarSize={36}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
