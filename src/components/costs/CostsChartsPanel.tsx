import { useMemo } from 'react';
import { formatCurrency } from '@/lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';
import { subMonths, format, parseISO, startOfMonth } from 'date-fns';
import type { Cost, CostCategory } from '@/types';

const CATEGORY_LABELS: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subempreitada',
  other: 'Outros',
};

const CATEGORY_COLORS_MAP: Record<string, string> = {
  material: 'hsl(var(--chart-1))',
  labor: 'hsl(var(--chart-2))',
  equipment: 'hsl(var(--chart-4))',
  subcontract: 'hsl(var(--chart-3))',
  other: 'hsl(var(--muted-foreground))',
};

interface CostsChartsPanelProps {
  costs: Cost[];
  categoryFilter: CostCategory | null;
  vendorFilter: string | null;
  onToggleCategory: (c: CostCategory) => void;
  onToggleVendor: (v: string) => void;
}

/**
 * Bipartite analytics panel — categories (donut + legend) and top vendors (bars).
 * Both are interactive: clicking filters the table below.
 */
export function CostsChartsPanel({
  costs, categoryFilter, vendorFilter, onToggleCategory, onToggleVendor,
}: CostsChartsPanelProps) {
  const categoryData = useMemo(() => {
    const grouped: Record<string, number> = {};
    for (const c of costs) grouped[c.category] = (grouped[c.category] || 0) + c.amount;
    return Object.entries(grouped)
      .sort(([, a], [, b]) => b - a)
      .map(([key, value]) => ({ key: key as CostCategory, name: CATEGORY_LABELS[key] || key, value }));
  }, [costs]);

  const vendorData = useMemo(() => {
    const grouped: Record<string, number> = {};
    for (const c of costs) {
      const key = c.vendor?.trim() || 'Sem fornecedor';
      grouped[key] = (grouped[key] || 0) + c.amount;
    }
    const sorted = Object.entries(grouped).sort(([, a], [, b]) => b - a).slice(0, 6);
    const max = sorted[0]?.[1] || 1;
    return sorted.map(([name, amount]) => ({ name, amount, pct: (amount / max) * 100 }));
  }, [costs]);

  const trendData = useMemo(() => {
    const now = new Date();
    const data: { month: string; gasto: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(now, i));
      const key = format(monthStart, 'yyyy-MM');
      const label = format(monthStart, 'MMM').replace('.', '');
      const total = costs
        .filter(c => format(parseISO(c.date), 'yyyy-MM') === key)
        .reduce((s, c) => s + c.amount, 0);
      data.push({ month: label, gasto: total });
    }
    return data;
  }, [costs]);

  const categoryTotal = categoryData.reduce((s, d) => s + d.value, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
      {/* Categories */}
      <div className="panel p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Categorias</p>
          {categoryFilter && (
            <button onClick={() => onToggleCategory(categoryFilter)} className="text-[10px] text-primary hover:underline">limpar</button>
          )}
        </div>
        {categoryData.length === 0 ? (
          <div className="h-[140px] flex items-center justify-center text-[11px] text-muted-foreground">Sem dados</div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-[100px] h-[100px] shrink-0">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={32}
                    outerRadius={48}
                    paddingAngle={2}
                    dataKey="value"
                    strokeWidth={0}
                    onClick={(d: any) => d?.key && onToggleCategory(d.key)}
                    cursor="pointer"
                  >
                    {categoryData.map((d) => (
                      <Cell
                        key={d.key}
                        fill={CATEGORY_COLORS_MAP[d.key] || 'hsl(var(--muted-foreground))'}
                        opacity={categoryFilter && categoryFilter !== d.key ? 0.25 : 1}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              {categoryData.slice(0, 5).map((d) => {
                const pct = categoryTotal > 0 ? Math.round((d.value / categoryTotal) * 100) : 0;
                const isActive = categoryFilter === d.key;
                return (
                  <button
                    key={d.key}
                    onClick={() => onToggleCategory(d.key)}
                    className={`w-full flex items-center gap-2 text-left rounded-[6px] px-1.5 py-1 -mx-1.5 transition-[background-color] duration-[120ms] ease-out ${
                      isActive ? 'bg-muted/60' : 'hover:bg-muted/40'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: CATEGORY_COLORS_MAP[d.key] }} />
                    <span className={`text-[11px] truncate flex-1 ${isActive ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>{d.name}</span>
                    <span className="text-[11px] font-mono-data font-semibold text-foreground tabular-nums">{pct}%</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Vendors */}
      <div className="panel p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Top Fornecedores</p>
          {vendorFilter !== null && (
            <button onClick={() => onToggleVendor(vendorFilter)} className="text-[10px] text-primary hover:underline">limpar</button>
          )}
        </div>
        {vendorData.length === 0 ? (
          <div className="h-[140px] flex items-center justify-center text-[11px] text-muted-foreground">Sem dados</div>
        ) : (
          <div className="space-y-1.5">
            {vendorData.map((v) => {
              const target = v.name === 'Sem fornecedor' ? '' : v.name;
              const isActive = vendorFilter === target;
              return (
                <button
                  key={v.name}
                  onClick={() => onToggleVendor(target)}
                  className={`w-full flex items-center gap-2 rounded-[6px] px-1.5 py-1 -mx-1.5 transition-[background-color] duration-[120ms] ease-out group ${
                    isActive ? 'bg-muted/60' : 'hover:bg-muted/40'
                  }`}
                >
                  <span className={`text-[11px] truncate w-[110px] shrink-0 text-left ${isActive ? 'text-foreground font-medium' : 'text-muted-foreground group-hover:text-foreground'}`}>{v.name}</span>
                  <div className="flex-1 h-[6px] rounded-full bg-border/60 overflow-hidden">
                    <div className="h-full rounded-full bg-primary/60" style={{ width: `${v.pct}%` }} />
                  </div>
                  <span className="text-[11px] font-mono-data font-semibold text-foreground tabular-nums shrink-0 w-[80px] text-right">
                    {formatCurrency(v.amount)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Monthly trend */}
      <div className="panel p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Últimos 6 meses</p>
        {trendData.every(d => d.gasto === 0) ? (
          <div className="h-[140px] flex items-center justify-center text-[11px] text-muted-foreground">Sem dados</div>
        ) : (
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={trendData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="costAreaFill2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.18} />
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
              <RechartsTooltip
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 6, fontSize: 11 }}
                formatter={(v: number) => [formatCurrency(v), 'Gasto']}
              />
              <Area type="monotone" dataKey="gasto" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#costAreaFill2)" dot={{ r: 2.5, fill: 'hsl(var(--primary))' }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
