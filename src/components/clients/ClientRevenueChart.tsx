import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { Project } from '@/types';

interface ClientRevenueChartProps {
  clients: { id: string; company: string }[];
  projects: Project[];
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(var(--chart-1))',
  'hsl(var(--muted-foreground))',
  'hsl(var(--accent-foreground))',
];

export function ClientRevenueChart({ clients, projects }: ClientRevenueChartProps) {
  const data = useMemo(() => {
    const map: Record<string, { budget: number; spent: number; company: string }> = {};
    projects.forEach(p => {
      if (!map[p.clientId]) {
        const client = clients.find(c => c.id === p.clientId);
        map[p.clientId] = { budget: 0, spent: 0, company: client?.company || '?' };
      }
      map[p.clientId].budget += p.budget;
      map[p.clientId].spent += p.spent;
    });
    return Object.entries(map)
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.budget - a.budget)
      .slice(0, 8);
  }, [clients, projects]);

  if (data.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: 0.12 }}
      className="bg-card border border-border rounded-[6px] p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-[13px] font-bold text-foreground">Orçamento por Empresa</h3>
          <p className="text-[11px] text-muted-foreground">Top 8 por volume (orçado vs realizado)</p>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary inline-block" /> Orçado</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-muted inline-block" /> Realizado</span>
        </div>
      </div>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" barGap={2} margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
            <XAxis
              type="number"
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            />
            <YAxis
              type="category"
              dataKey="company"
              tick={{ fontSize: 11, fill: 'hsl(var(--foreground))' }}
              axisLine={false}
              tickLine={false}
              width={100}
            />
            <Tooltip
              contentStyle={{
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 6,
                fontSize: 12,
              }}
              formatter={(value: number, name: string) => [
                `R$ ${value.toLocaleString('pt-BR')}`,
                name === 'budget' ? 'Orçado' : 'Realizado',
              ]}
            />
            <Bar dataKey="budget" radius={[0, 3, 3, 0]} maxBarSize={16}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
            <Bar dataKey="spent" radius={[0, 3, 3, 0]} maxBarSize={16} fill="hsl(var(--muted))" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
