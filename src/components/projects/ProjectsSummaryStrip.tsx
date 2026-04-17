import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, DollarSign, FolderKanban } from 'lucide-react';
import type { Project } from '@/types';
import { getProjectSpent } from '@/stores/projectStore';
import { useCountUp } from '@/hooks/useCountUp';

interface Props {
  projects: Project[];
}

const chip = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.35, delay: i * 0.06 } }),
};

function AnimatedNumber({ value }: { value: number }) {
  const v = useCountUp(value);
  return <>{v}</>;
}

function AnimatedCurrency({ value }: { value: number }) {
  const v = useCountUp(value);
  return <>{formatCurrency(v)}</>;
}

export function ProjectsSummaryStrip({ projects }: Props) {
  const active = projects.filter(p => p.status === 'active').length;
  const atRisk = projects.filter(p => p.status === 'risk').length;
  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = projects.reduce((s, p) => s + getProjectSpent(p.id), 0);
  const spentRatio = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const kpis = [
    { label: 'Total', value: projects.length, icon: FolderKanban, accent: false, type: 'num' as const },
    { label: 'Em andamento', value: active, icon: Activity, accent: false, type: 'num' as const },
    { label: 'Atenção', value: atRisk, icon: AlertTriangle, accent: atRisk > 0, type: 'num' as const },
    { label: 'Orçamento', value: totalBudget, icon: DollarSign, accent: false, type: 'currency' as const, sub: `${spentRatio}% executado` },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {kpis.map((k, i) => (
        <motion.div
          key={k.label}
          custom={i}
          initial="hidden"
          animate="visible"
          variants={chip}
          className={`relative flex items-center gap-3 rounded-[8px] border px-4 py-3.5 transition-colors ${
            k.accent
              ? 'border-destructive/30 bg-destructive/5'
              : 'border-border bg-card'
          }`}
        >
          <div className={`flex items-center justify-center rounded-[6px] shrink-0 ${
            k.accent ? 'bg-destructive/10 text-destructive' : 'bg-secondary text-muted-foreground'
          }`} style={{ width: 36, height: 36 }}>
            <k.icon className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-muted-foreground leading-none">
              {k.label}
            </span>
            <span className={`tabular-nums font-semibold leading-tight mt-0.5 truncate ${
              k.accent ? 'text-destructive text-lg' : 'text-foreground text-lg'
            }`} style={{ letterSpacing: '-0.3px' }}>
              {k.type === 'currency' ? <AnimatedCurrency value={k.value} /> : <AnimatedNumber value={k.value} />}
            </span>
            {k.sub && (
              <span className="text-[10px] text-muted-foreground/60 tabular-nums leading-none mt-0.5">{k.sub}</span>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
