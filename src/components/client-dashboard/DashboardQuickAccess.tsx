import { Link } from 'react-router-dom';
import type { Project } from '@/types';
import { Calendar, CheckSquare, FolderOpen, Phone, Users, Briefcase, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCountUp } from '@/hooks/useCountUp';

interface DashboardQuickAccessProps {
  activeProjects: Project[];
  totalPendingApprovals: number;
}

const chipVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 28, delay: i * 0.06 },
  }),
};

interface KpiChipProps {
  icon: typeof Briefcase;
  label: string;
  value: number;
  href: string;
  index: number;
  urgent?: boolean;
  actionLabel?: string;
}

function KpiChip({ icon: Icon, label, value, href, index, urgent, actionLabel }: KpiChipProps) {
  const animatedValue = useCountUp(value);

  return (
    <motion.div custom={index} initial="hidden" animate="visible" variants={chipVariants} className="min-w-0">
      <Link
        to={href}
        className={`group relative flex items-center justify-between gap-3 h-full bg-card hover:bg-accent/40 transition-colors duration-150 px-4 py-3 min-w-0 ${
          urgent ? 'bg-primary/[0.03]' : ''
        }`}
      >
        {urgent && (
          <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary" aria-hidden />
        )}

        <div className="flex items-center gap-3 min-w-0">
          <Icon
            className={`h-4 w-4 shrink-0 ${urgent ? 'text-primary' : 'text-muted-foreground'}`}
            strokeWidth={1.8}
          />
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/70 leading-none">
              {label}
            </span>
            <span className={`font-mono-data tabular-nums text-[18px] font-semibold leading-tight mt-1 ${urgent ? 'text-primary' : 'text-foreground'}`}>
              {animatedValue}
            </span>
          </div>
        </div>

        {actionLabel ? (
          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">
            {actionLabel}
          </span>
        ) : (
          <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground/30 transition-transform duration-150 group-hover:translate-x-0.5" />
        )}
      </Link>
    </motion.div>
  );
}

export function DashboardQuickAccess({ activeProjects, totalPendingApprovals }: DashboardQuickAccessProps) {
  if (activeProjects.length === 0) return null;

  const approvalsHref = activeProjects.length === 1
    ? `/client/projects/${activeProjects[0].id}?tab=approvals`
    : '/client/projects';

  const chips: {
    icon: typeof Briefcase;
    label: string;
    value: number;
    href: string;
    urgent?: boolean;
    actionLabel?: string;
  }[] = [
    { icon: Briefcase, label: 'Obras', value: activeProjects.length, href: '/client/projects' },
    { icon: Phone, label: 'Chamadas', value: 0, href: '/client/calls', actionLabel: 'Solicitar' },
    { icon: Users, label: 'Equipe', value: 0, href: '/client/team' },
    { icon: FolderOpen, label: 'Documentos', value: 0, href: '/client/documents', actionLabel: 'Enviar' },
    { icon: Calendar, label: 'Cronograma', value: 0, href: '/client/timeline' },
  ];

  if (totalPendingApprovals > 0) {
    chips.unshift({
      icon: CheckSquare, label: 'Aprovações', value: totalPendingApprovals,
      href: approvalsHref, urgent: true,
    });
  }

  return (
    <section className="w-full flex flex-col gap-2">
      <h2 className="text-[10px] font-bold uppercase tracking-[0.07em] text-muted-foreground/60 pl-0.5">
        Acesso rápido
      </h2>
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:[grid-template-columns:repeat(var(--qa-cols),minmax(0,1fr))] bg-card border border-border rounded-[6px] overflow-hidden divide-x divide-y sm:divide-y-0 divide-border"
        style={{ ['--qa-cols' as any]: chips.length }}
      >
        {chips.map((chip, i) => (
          <KpiChip
            key={chip.label}
            icon={chip.icon}
            label={chip.label}
            value={chip.value}
            href={chip.href}
            index={i}
            urgent={chip.urgent}
            actionLabel={chip.actionLabel}
          />
        ))}
      </div>
    </section>
  );
}
