import { motion } from 'framer-motion';
import { useCountUp } from '@/hooks/useCountUp';
import { Users, Briefcase, AlertTriangle, Activity } from 'lucide-react';

interface TeamSummaryStripProps {
  totalMembers: number;
  activeMembers: number;
  overloadedCount: number;
  idleCount: number;
}

function AnimatedKpi({ value, label, icon: Icon, color }: { value: number; label: string; icon: any; color: string }) {
  const animated = useCountUp(value);
  return (
    <div className="flex items-center gap-3 bg-card border border-border rounded-[6px] px-4 py-3 min-w-[160px]">
      <div className={`h-9 w-9 rounded-[6px] flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-lg font-bold font-mono-data tabular-nums text-foreground">{animated}</p>
        <p className="text-[11px] text-muted-foreground font-medium">{label}</p>
      </div>
    </div>
  );
}

export function TeamSummaryStrip({ totalMembers, activeMembers, overloadedCount, idleCount }: TeamSummaryStripProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.08 }}
      className="flex flex-wrap gap-3"
    >
      <AnimatedKpi value={totalMembers} label="Total" icon={Users} color="bg-primary/10 text-primary" />
      <AnimatedKpi value={activeMembers} label="Com etapas ativas" icon={Activity} color="bg-emerald-500/10 text-emerald-500" />
      <AnimatedKpi value={overloadedCount} label="Sobrecarregados" icon={AlertTriangle} color="bg-amber-500/10 text-amber-500" />
      <AnimatedKpi value={idleCount} label="Sem etapas" icon={Briefcase} color="bg-muted text-muted-foreground" />
    </motion.div>
  );
}
