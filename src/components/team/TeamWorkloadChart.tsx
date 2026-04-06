import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import type { TeamMember } from '@/types';

interface Stage {
  id: string;
  name: string;
  status: string;
  progress: number;
  projectId: string;
  leaderId: string;
  memberIds: string[];
}

interface TeamWorkloadChartProps {
  members: TeamMember[];
  stages: Stage[];
  overloadThreshold?: number;
}

export function TeamWorkloadChart({ members, stages, overloadThreshold = 4 }: TeamWorkloadChartProps) {
  const data = useMemo(() => {
    return members
      .map(m => {
        const memberStages = stages.filter(s => s.leaderId === m.id || s.memberIds.includes(m.id));
        const active = memberStages.filter(s => s.status === 'in_progress').length;
        const total = memberStages.length;
        const firstName = m.name.split(' ')[0];
        return { name: firstName, active, total, id: m.id };
      })
      .sort((a, b) => b.active - a.active)
      .slice(0, 12);
  }, [members, stages]);

  if (data.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: 0.1 }}
      className="bg-card border border-border rounded-[6px] p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-[13px] font-bold text-foreground">Distribuição de Carga</h3>
          <p className="text-[11px] text-muted-foreground">Etapas ativas por membro (top 12)</p>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary inline-block" /> Ativas</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-muted-foreground/20 inline-block" /> Demais</span>
        </div>
      </div>
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 6,
                fontSize: 12,
              }}
              formatter={(value: number, name: string) => [value, name === 'active' ? 'Ativas' : 'Outras']}
              labelStyle={{ fontWeight: 700, fontSize: 12 }}
            />
            <ReferenceLine
              y={overloadThreshold}
              stroke="hsl(var(--destructive))"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
            />
            <Bar dataKey="active" stackId="a" radius={[0, 0, 0, 0]} maxBarSize={28}>
              {data.map((entry) => (
                <Cell
                  key={entry.id}
                  fill={entry.active >= overloadThreshold ? 'hsl(var(--chart-3))' : 'hsl(var(--primary))'}
                />
              ))}
            </Bar>
            <Bar dataKey="total" stackId="a" radius={[3, 3, 0, 0]} maxBarSize={28} fill="hsl(var(--muted))" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
