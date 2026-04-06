import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { DollarSign } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Project } from '@/types';

interface ClientRevenueChartProps {
  clients: { id: string; company: string }[];
  projects: Project[];
}

export function ClientRevenueChart({ clients, projects }: ClientRevenueChartProps) {
  const { data, totalBudget, totalSpent, pct } = useMemo(() => {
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
    return { data: sorted, totalBudget: tb, totalSpent: ts, pct: tb > 0 ? Math.round((ts / tb) * 100) : 0 };
  }, [clients, projects]);

  if (data.length === 0) return null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const budget = payload.find((p: any) => p.dataKey === 'budget')?.value ?? 0;
    const spent = payload.find((p: any) => p.dataKey === 'spent')?.value ?? 0;
    const spentPct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    return (
      <div className="bg-card border border-border rounded-[6px] shadow-lg px-4 py-3 min-w-[180px]">
        <p className="text-[11px] font-semibold text-foreground mb-2">{label}</p>
        <div className="space-y-1.5">
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-primary" />
            Orçado: <span className="font-semibold text-foreground">{formatCurrency(budget)}</span>
          </p>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: 'hsl(var(--navy))' }} />
            Realizado: <span className="font-semibold text-foreground">{formatCurrency(spent)}</span>
          </p>
        </div>
        <div className="mt-2 pt-2 border-t border-border">
          <p className="text-[10px] font-semibold text-muted-foreground">
            {spentPct}% do orçamento consumido
          </p>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: 0.12 }}
      className="panel overflow-hidden"
    >
      {/* Header — same pattern as dashboard charts */}
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <DollarSign className="h-3.5 w-3.5 text-foreground/40" />
          <h2 className="text-[14px] font-semibold text-foreground">Orçamento por Empresa</h2>
        </div>
        <div className="flex items-center gap-4">
          {/* Summary KPIs */}
          <div className="hidden sm:flex items-center gap-3 mr-2">
            <span className="text-[11px] text-muted-foreground">
              Total: <span className="font-semibold text-foreground">{formatCurrency(totalBudget)}</span>
            </span>
            <span className={`text-[11px] font-semibold ${pct > 90 ? 'text-destructive' : pct > 70 ? 'text-amber-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {pct}% utilizado
            </span>
          </div>
          {/* Legend */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-primary" />
              <span className="text-[10px] font-semibold text-primary">Orçado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'hsl(var(--navy))' }} />
              <span className="text-[10px] font-semibold" style={{ color: 'hsl(var(--navy))' }}>Realizado</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chart body */}
      <div className="px-2 pt-4 pb-2">
        <ResponsiveContainer width="100%" height={data.length * 48 + 32}>
          <BarChart data={data} layout="vertical" barGap={4} margin={{ top: 4, right: 20, bottom: 0, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.4} horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', opacity: 0.6 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)}
            />
            <YAxis
              type="category"
              dataKey="company"
              tick={{ fontSize: 11, fill: 'hsl(var(--foreground))' }}
              axisLine={false}
              tickLine={false}
              width={110}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.3 }} />
            <Bar
              dataKey="budget"
              radius={[0, 3, 3, 0]}
              maxBarSize={14}
              fill="hsl(var(--primary))"
              fillOpacity={0.85}
            />
            <Bar
              dataKey="spent"
              radius={[0, 3, 3, 0]}
              maxBarSize={14}
              fill="hsl(var(--navy))"
              fillOpacity={0.7}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
