import { useMemo } from 'react';
import { formatCurrency } from '@/lib/utils';
import { useCountUp } from '@/hooks/useCountUp';
import { Sparkline } from '@/components/dashboard/Sparkline';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
} from 'recharts';
import type { Cost } from '@/types';
import { subMonths, format, parseISO, startOfMonth } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

const CATEGORY_LABELS: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subempreitada',
  other: 'Outros',
};

const CATEGORY_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

const statusDot: Record<string, string> = {
  pending: 'bg-[hsl(var(--status-warning))]',
  approved: 'bg-[hsl(var(--status-info))]',
  paid: 'bg-[hsl(var(--status-success))]',
};

/* ── Animated KPI chip ── */
function KpiChip({ label, value, dot, sparkData, delta }: {
  label: string;
  value: number;
  dot?: string;
  sparkData?: number[];
  delta?: number | null;
}) {
  const animated = useCountUp(Math.round(value), 900);
  return (
    <div className="flex items-center justify-between gap-2">
      <div>
        <div className="flex items-center gap-1.5 mb-0.5">
          {dot && <span className={`h-2 w-2 rounded-full ${dot}`} />}
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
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
        <p className="font-mono-data text-lg font-semibold text-foreground">
          {formatCurrency(animated)}
        </p>
      </div>
      {sparkData && sparkData.length >= 2 && (
        <Sparkline data={sparkData} width={56} height={22} />
      )}
    </div>
  );
}

/* ── Mini Donut (inline) ── */
function MiniDonut({ costs }: { costs: Cost[] }) {
  const data = useMemo(() => {
    const grouped: Record<string, number> = {};
    for (const c of costs) grouped[c.category] = (grouped[c.category] || 0) + c.amount;
    return Object.entries(grouped)
      .sort(([, a], [, b]) => b - a)
      .map(([key, value]) => ({ name: CATEGORY_LABELS[key] || key, value, key }));
  }, [costs]);

  const total = data.reduce((s, d) => s + d.value, 0);
  if (data.length === 0) return null;

  return (
    <TooltipProvider>
      <div className="flex items-center gap-3">
        <div className="w-[72px] h-[72px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={22} outerRadius={34} paddingAngle={2} dataKey="value" strokeWidth={0}>
                {data.map((_, i) => (
                  <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-1 flex-1 min-w-0">
          {data.slice(0, 4).map((d, i) => {
            const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
            return (
              <Tooltip key={d.key}>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1.5 cursor-default">
                    <div className="w-2 h-2 rounded-sm shrink-0" style={{ background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                    <span className="text-[10px] text-muted-foreground truncate flex-1">{d.name}</span>
                    <span className="text-[10px] font-semibold text-foreground tabular-nums">{pct}%</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-[11px]">
                  {d.name}: {formatCurrency(d.value)}
                </TooltipContent>
              </Tooltip>
            );
          })}
          {data.length > 4 && (
            <p className="text-[9px] text-muted-foreground/50">+{data.length - 4} categorias</p>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

/* ── Top Vendors (clickable drill-down) ── */
function TopVendors({ costs, onVendorClick }: { costs: Cost[]; onVendorClick?: (vendor: string) => void }) {
  const vendors = useMemo(() => {
    const grouped: Record<string, number> = {};
    for (const c of costs) {
      const key = c.vendor?.trim() || 'Sem fornecedor';
      grouped[key] = (grouped[key] || 0) + c.amount;
    }
    const sorted = Object.entries(grouped).sort(([, a], [, b]) => b - a).slice(0, 5);
    const max = sorted[0]?.[1] || 1;
    return sorted.map(([name, amount]) => ({ name, amount, pct: (amount / max) * 100 }));
  }, [costs]);

  if (vendors.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">Top Fornecedores</p>
      {vendors.map((v) => (
        <button
          key={v.name}
          className="flex items-center gap-2 w-full text-left group hover:bg-accent/30 rounded-md px-1 py-0.5 -mx-1 transition-colors"
          onClick={() => onVendorClick?.(v.name === 'Sem fornecedor' ? '' : v.name)}
        >
          <span className="text-[10px] text-muted-foreground group-hover:text-foreground truncate w-[90px] shrink-0 transition-colors">{v.name}</span>
          <div className="flex-1 h-[5px] rounded-full bg-border overflow-hidden">
            <div
              className="h-full rounded-full bg-primary/50 transition-all"
              style={{ width: `${v.pct}%` }}
            />
          </div>
          <span className="text-[10px] font-semibold text-foreground tabular-nums shrink-0 w-[70px] text-right">
            {formatCurrency(v.amount)}
          </span>
        </button>
      ))}
    </div>
  );
}

/* ── Anomaly alerts ── */
function AnomalyAlerts({ costs }: { costs: Cost[] }) {
  const anomalies = useMemo(() => {
    // compute avg per category
    const categoryAmounts: Record<string, number[]> = {};
    for (const c of costs) {
      if (!categoryAmounts[c.category]) categoryAmounts[c.category] = [];
      categoryAmounts[c.category].push(c.amount);
    }
    const categoryAvg: Record<string, number> = {};
    for (const [cat, amounts] of Object.entries(categoryAmounts)) {
      categoryAvg[cat] = amounts.reduce((s, a) => s + a, 0) / amounts.length;
    }
    // find outliers (>2x avg and at least 3 items in category)
    return costs
      .filter(c => {
        const avg = categoryAvg[c.category];
        return avg > 0 && (categoryAmounts[c.category]?.length ?? 0) >= 3 && c.amount > avg * 2;
      })
      .slice(0, 3)
      .map(c => ({
        id: c.id,
        description: c.description,
        amount: c.amount,
        avg: categoryAvg[c.category],
        category: CATEGORY_LABELS[c.category] || c.category,
        ratio: Math.round(c.amount / categoryAvg[c.category]),
      }));
  }, [costs]);

  if (anomalies.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2">
        <AlertTriangle className="h-3 w-3 text-[hsl(var(--status-warning))]" />
        Alertas de Anomalia
      </p>
      {anomalies.map((a) => (
        <div key={a.id} className="flex items-start gap-2 text-[10px] bg-[hsl(var(--status-warning)/0.06)] rounded-md px-2.5 py-1.5 border border-[hsl(var(--status-warning)/0.12)]">
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{a.description}</p>
            <p className="text-muted-foreground">{a.category} · {a.ratio}x acima da média</p>
          </div>
          <span className="font-mono-data font-semibold text-foreground shrink-0">{formatCurrency(a.amount)}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Monthly Trend Chart ── */
function MonthlyTrendChart({ costs }: { costs: Cost[] }) {
  const chartData = useMemo(() => {
    const now = new Date();
    const data: { month: string; gasto: number; acumulado: number }[] = [];
    let accumulated = 0;
    for (let i = 5; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(now, i));
      const key = format(monthStart, 'yyyy-MM');
      const label = format(monthStart, 'MMM').replace('.', '');
      const total = costs
        .filter(c => format(parseISO(c.date), 'yyyy-MM') === key)
        .reduce((s, c) => s + c.amount, 0);
      accumulated += total;
      data.push({ month: label, gasto: total, acumulado: accumulated });
    }
    return data;
  }, [costs]);

  if (chartData.every(d => d.gasto === 0)) return null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg px-3 py-2">
        <p className="text-[11px] font-semibold text-foreground mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.dataKey} className="text-[10px] text-muted-foreground">
            {p.dataKey === 'gasto' ? 'Mensal' : 'Acumulado'}: {formatCurrency(p.value)}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-3">Tendência Mensal</p>
      <ResponsiveContainer width="100%" height={140}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="costAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.4} vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={false} tickLine={false} width={45}
            tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)}
          />
          <RechartsTooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="gasto" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#costAreaFill)" dot={{ r: 2.5, fill: 'hsl(var(--primary))' }} />
          <Area type="monotone" dataKey="acumulado" stroke="hsl(var(--foreground))" strokeWidth={1.5} strokeDasharray="4 3" fill="none" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-[2px] rounded bg-primary" />
          <span className="text-[9px] text-muted-foreground">Mensal</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-[2px] rounded bg-foreground border-dashed" style={{ borderTop: '1.5px dashed hsl(var(--foreground))' }} />
          <span className="text-[9px] text-muted-foreground">Acumulado</span>
        </div>
      </div>
    </div>
  );
}

/* ── Mini Heatmap (GitHub-style) ── */
function MiniHeatmap({ costs }: { costs: Cost[] }) {
  const { weeks, maxVal } = useMemo(() => {
    const now = new Date();
    const dayMap: Record<string, number> = {};
    for (const c of costs) {
      const key = c.date.slice(0, 10);
      dayMap[key] = (dayMap[key] || 0) + c.amount;
    }
    // last 12 weeks (84 days)
    const totalDays = 84;
    const weeks: { day: number; date: string; value: number }[][] = [];
    let currentWeek: { day: number; date: string; value: number }[] = [];
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = format(d, 'yyyy-MM-dd');
      const dayOfWeek = d.getDay();
      currentWeek.push({ day: dayOfWeek, date: key, value: dayMap[key] || 0 });
      if (dayOfWeek === 6 || i === 0) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    const maxVal = Math.max(...Object.values(dayMap), 1);
    return { weeks, maxVal };
  }, [costs]);

  return (
    <TooltipProvider>
      <div>
        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">Atividade (12 semanas)</p>
        <div className="flex gap-[3px]">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((d) => {
                const intensity = d.value > 0 ? Math.max(0.15, Math.min(1, d.value / maxVal)) : 0;
                return (
                  <Tooltip key={d.date}>
                    <TooltipTrigger asChild>
                      <div
                        className="w-[10px] h-[10px] rounded-[2px] border border-transparent hover:border-foreground/20 transition-colors"
                        style={{
                          background: d.value > 0
                            ? `hsl(var(--primary) / ${intensity})`
                            : 'hsl(var(--border) / 0.4)',
                        }}
                      />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-[10px]">
                      {format(parseISO(d.date), 'dd/MM')} · {d.value > 0 ? formatCurrency(d.value) : 'Sem gastos'}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}

/* ── Main Hero ── */
interface CostHeroPanelProps {
  costs: Cost[];
  projectCount: number;
  onVendorDrillDown?: (vendor: string) => void;
}

export function CostHeroPanel({ costs, projectCount, onVendorDrillDown }: CostHeroPanelProps) {
  const globalPending = costs.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
  const globalApproved = costs.filter(c => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
  const globalPaid = costs.filter(c => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
  const globalTotal = globalPending + globalApproved + globalPaid;
  const paidPct = globalTotal > 0 ? (globalPaid / globalTotal) * 100 : 0;
  const approvedPct = globalTotal > 0 ? (globalApproved / globalTotal) * 100 : 0;
  const pendingPct = globalTotal > 0 ? (globalPending / globalTotal) * 100 : 0;

  // Monthly sparkline + delta
  const { monthlyData, monthDelta } = useMemo(() => {
    const now = new Date();
    const months: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(now, i));
      const key = format(monthStart, 'yyyy-MM');
      const total = costs
        .filter(c => format(parseISO(c.date), 'yyyy-MM') === key)
        .reduce((s, c) => s + c.amount, 0);
      months.push(total);
    }
    const current = months[months.length - 1];
    const prev = months[months.length - 2];
    const delta = prev > 0 ? Math.round(((current - prev) / prev) * 100) : null;
    return { monthlyData: months, monthDelta: delta };
  }, [costs]);

  return (
    <div className="panel overflow-hidden">
      <div className="p-4 md:p-5">
        {/* KPIs row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-4">
          <KpiChip label="Total Geral" value={globalTotal} sparkData={monthlyData} delta={monthDelta} />
          <KpiChip label="Pendente" value={globalPending} dot={statusDot.pending} />
          <KpiChip label="Aprovado" value={globalApproved} dot={statusDot.approved} />
          <KpiChip label="Pago" value={globalPaid} dot={statusDot.paid} />
        </div>

        {/* Stacked bar */}
        {globalTotal > 0 && (
          <div className="h-2 rounded-full bg-secondary overflow-hidden flex mb-3">
            <div className="bg-[hsl(var(--status-success))] transition-all" style={{ width: `${paidPct}%` }} />
            <div className="bg-[hsl(var(--status-info))] transition-all" style={{ width: `${approvedPct}%` }} />
            <div className="bg-[hsl(var(--status-warning))] transition-all" style={{ width: `${pendingPct}%` }} />
          </div>
        )}

        <p className="text-[10px] text-muted-foreground mb-5">
          {costs.length} {costs.length === 1 ? 'custo' : 'custos'} em {projectCount} {projectCount === 1 ? 'projeto' : 'projetos'}
        </p>

        {/* Row 2: Donut + Vendors + Anomalies */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-border">
          <MiniDonut costs={costs} />
          <TopVendors costs={costs} onVendorClick={onVendorDrillDown} />
          <AnomalyAlerts costs={costs} />
        </div>

        {/* Row 3: Trend chart + Heatmap */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 pt-5 mt-5 border-t border-border">
          <div className="lg:col-span-3">
            <MonthlyTrendChart costs={costs} />
          </div>
          <div className="lg:col-span-2">
            <MiniHeatmap costs={costs} />
          </div>
        </div>
      </div>
    </div>
  );
}
