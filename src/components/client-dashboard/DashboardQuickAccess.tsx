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
    <motion.div custom={index} initial="hidden" animate="visible" variants={chipVariants}>
      <Link
        to={href}
        className={`group relative flex flex-col gap-2.5 bg-card border transition-all duration-200 active:scale-[0.985] hover:-translate-y-px overflow-hidden ${
          urgent ? 'border-primary/30 hover:border-primary/50' : 'border-border hover:border-border/80'
        }`}
        style={{ padding: '14px 16px', borderRadius: 6, minWidth: 0 }}
      >
        {urgent && (
          <div className="absolute left-0 top-0 bottom-0" style={{ width: 2, background: 'hsl(var(--primary))' }} />
        )}

        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex items-center justify-center shrink-0 ${urgent ? 'bg-primary/10' : 'bg-white dark:bg-secondary'}`}
            style={{ width: 32, height: 32, borderRadius: 6 }}
          >
            <Icon
              className={urgent ? 'text-primary' : 'text-foreground/70'}
              style={{ width: 16, height: 16, strokeWidth: 1.8 }}
            />
          </div>
          {actionLabel ? (
            <div
              className="shrink-0 bg-primary text-primary-foreground transition-transform duration-150 group-hover:scale-[1.03]"
              style={{ borderRadius: 6, padding: '4px 10px', fontSize: 10, fontWeight: 600 }}
            >
              {actionLabel}
            </div>
          ) : (
            <ArrowRight
              className="text-muted-foreground/30 transition-transform duration-150 group-hover:translate-x-0.5"
              style={{ width: 12, height: 12 }}
            />
          )}
        </div>

        <div className="flex flex-col gap-0.5">
          <span
            className="text-muted-foreground/60 uppercase tracking-wide"
            style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', lineHeight: 1 }}
          >
            {label}
          </span>
          <span
            className={`font-mono-data tabular-nums ${urgent ? 'text-primary' : 'text-foreground'}`}
            style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1 }}
          >
            {animatedValue}
          </span>
        </div>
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
        className="grid gap-2.5 grid-cols-2 sm:grid-cols-3"
        style={{ ['--qa-cols' as any]: chips.length }}
      >
        <style>{`@media (min-width: 1024px){.qa-grid{grid-template-columns:repeat(var(--qa-cols),minmax(0,1fr))!important;}}`}</style>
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
