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
        className={`group relative flex h-full min-h-[88px] items-center gap-3 bg-card transition-colors duration-200 active:bg-secondary/40 hover:bg-secondary/30 overflow-hidden ${
          urgent ? 'bg-primary/[0.03]' : ''
        }`}
        style={{ padding: '14px 16px', minWidth: 0 }}
      >
        {urgent && (
          <div className="absolute left-0 top-0 bottom-0" style={{ width: 2, background: 'hsl(var(--primary))' }} />
        )}

        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[6px] border border-border bg-muted/30 px-3 py-2.5">
          <div
            className={`flex items-center justify-center shrink-0 ${urgent ? 'bg-primary/10' : 'bg-background'}`}
            style={{ width: 40, height: 40, borderRadius: 6 }}
          >
            <Icon
              className={urgent ? 'text-primary' : 'text-foreground/70'}
              style={{ width: 17, height: 17, strokeWidth: 1.8 }}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <span
              className="text-muted-foreground/70 uppercase tracking-wide"
              style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', lineHeight: 1 }}
            >
              {label}
            </span>
            <span
              className={`font-mono-data tabular-nums ${urgent ? 'text-primary' : 'text-foreground'}`}
              style={{ fontSize: 20, fontWeight: 650, lineHeight: 1 }}
            >
              {animatedValue}
            </span>
          </div>
        </div>

        {actionLabel ? (
          <div
            className="inline-flex h-[62px] shrink-0 items-center justify-center gap-2 rounded-[6px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform duration-150 group-hover:translate-y-[-1px]"
          >
            <ArrowRight style={{ width: 15, height: 15 }} />
            {actionLabel}
          </div>
        ) : (
          <ArrowRight
            className="shrink-0 text-muted-foreground/30 transition-transform duration-150 group-hover:translate-x-0.5"
            style={{ width: 14, height: 14 }}
          />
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
    <div className="w-full flex flex-col gap-2">
      <h2
        className="text-muted-foreground/60"
        style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', paddingLeft: 2 }}
      >
        Acesso rápido
      </h2>
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:[grid-template-columns:repeat(var(--qa-cols),minmax(0,1fr))] bg-card border border-border overflow-hidden divide-x divide-y sm:divide-y-0 divide-border"
        style={{ ['--qa-cols' as any]: chips.length, borderRadius: 6 }}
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
    </div>
  );
}
