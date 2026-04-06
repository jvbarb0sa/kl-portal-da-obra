import { useMemo } from 'react';
import { formatCurrency } from '@/lib/utils';
import { useCountUp } from '@/hooks/useCountUp';
import { Sparkline } from '@/components/dashboard/Sparkline';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import type { Cost } from '@/types';
import { subMonths, format, parseISO, startOfMonth } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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
function KpiChip({ label, value, dot, sparkData }: {
  label: string;
  value: number;
  dot?: string;
  sparkData?: number[];
}) {
  const animated = useCountUp(Math.round(value), 900);
  return (
    <div className="flex items-center justify-between gap-2">
      <div>
        <div className="flex items-center gap-1.5 mb-0.5">
          {dot && <span className={`h-2 w-2 rounded-full ${dot}`} />}
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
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

/* ── Top Vendors ── */
function TopVendors({ costs }: { costs: Cost[] }) {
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
        <div key={v.name} className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground truncate w-[90px] shrink-0">{v.name}</span>
          <div className="flex-1 h-[5px] rounded-full bg-border overflow-hidden">
            <div
              className="h-full rounded-full bg-primary/50 transition-all"
              style={{ width: `${v.pct}%` }}
            />
          </div>
          <span className="text-[10px] font-semibold text-foreground tabular-nums shrink-0 w-[70px] text-right">
            {formatCurrency(v.amount)}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Main Hero ── */
interface CostHeroPanelProps {
  costs: Cost[];
  projectCount: number;
}

export function CostHeroPanel({ costs, projectCount }: CostHeroPanelProps) {
  const globalPending = costs.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
  const globalApproved = costs.filter(c => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
  const globalPaid = costs.filter(c => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
  const globalTotal = globalPending + globalApproved + globalPaid;
  const paidPct = globalTotal > 0 ? (globalPaid / globalTotal) * 100 : 0;
  const approvedPct = globalTotal > 0 ? (globalApproved / globalTotal) * 100 : 0;
  const pendingPct = globalTotal > 0 ? (globalPending / globalTotal) * 100 : 0;

  // Monthly sparkline data (last 6 months)
  const monthlyData = useMemo(() => {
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
    return months;
  }, [costs]);

  return (
    <div className="panel overflow-hidden">
      <div className="p-4 md:p-5">
        {/* KPIs row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-4">
          <KpiChip label="Total Geral" value={globalTotal} sparkData={monthlyData} />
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

        {/* Bottom row: Donut + Vendors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-border">
          <MiniDonut costs={costs} />
          <TopVendors costs={costs} />
        </div>
      </div>
    </div>
  );
}
