import { motion } from 'framer-motion';
import { useCountUp } from '@/hooks/useCountUp';
import { Building2, HardHat, AlertTriangle, DollarSign, TrendingUp } from 'lucide-react';

interface Props {
  totalClients: number;
  totalProjects: number;
  clientsWithoutProject: number;
  totalBudget: number;
  avgTicket: number;
  riskClients: number;
}

function AnimatedKpi({ value, label, icon: Icon, color, prefix, suffix }: {
  value: number; label: string; icon: any; color: string; prefix?: string; suffix?: string;
}) {
  const animated = useCountUp(value);
  const formatted = prefix
    ? `${prefix} ${animated.toLocaleString('pt-BR')}`
    : suffix
      ? `${animated}${suffix}`
      : String(animated);

  return (
    <div className="flex items-center gap-3">
      <div className={`h-9 w-9 rounded-[6px] flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-lg font-bold font-mono-data tabular-nums leading-none text-foreground">{formatted}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">{label}</p>
      </div>
    </div>
  );
}

export function ClientSummaryStrip({ totalClients, totalProjects, clientsWithoutProject, totalBudget, avgTicket, riskClients }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.06 }}
      className="surface-support flex flex-wrap items-center gap-6 lg:gap-8 px-5 py-4"
    >
      <AnimatedKpi value={totalClients} label="Empresas" icon={Building2} color="bg-primary/10 text-primary" />
      <div className="h-8 w-px bg-border hidden sm:block" />
      <AnimatedKpi value={totalProjects} label="Projetos" icon={HardHat} color="bg-emerald-500/10 text-emerald-500" />
      <div className="h-8 w-px bg-border hidden sm:block" />
      <AnimatedKpi value={Math.round(totalBudget / 1000)} label="Orçamento total (k)" icon={DollarSign} color="bg-primary/10 text-primary" prefix="R$" />
      <div className="h-8 w-px bg-border hidden lg:block" />
      <AnimatedKpi value={Math.round(avgTicket / 1000)} label="Ticket médio (k)" icon={TrendingUp} color="bg-muted text-muted-foreground" prefix="R$" />
      <div className="h-8 w-px bg-border hidden sm:block" />
      {riskClients > 0 && (
        <AnimatedKpi value={riskClients} label="Com risco" icon={AlertTriangle} color="bg-destructive/10 text-destructive" />
      )}
      {clientsWithoutProject > 0 && (
        <>
          <div className="h-8 w-px bg-border hidden sm:block" />
          <AnimatedKpi value={clientsWithoutProject} label="Sem projeto" icon={AlertTriangle} color="bg-amber-500/10 text-amber-500" />
        </>
      )}
    </motion.div>
  );
}
