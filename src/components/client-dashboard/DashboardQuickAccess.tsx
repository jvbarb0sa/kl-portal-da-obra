import { Link } from 'react-router-dom';
import type { Project } from '@/types';
import { Calendar, ChevronRight, CheckSquare, FolderOpen, Phone, Users, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardQuickAccessProps {
  activeProjects: Project[];
  totalPendingApprovals: number;
}

const rowVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { type: 'spring', stiffness: 280, damping: 26, delay: i * 0.05 },
  }),
};

export function DashboardQuickAccess({ activeProjects, totalPendingApprovals }: DashboardQuickAccessProps) {
  if (activeProjects.length === 0) return null;

  const approvalsHref = activeProjects.length === 1
    ? `/client/projects/${activeProjects[0].id}?tab=approvals`
    : '/client/projects';

  const actions: {
    icon: typeof CheckSquare;
    label: string;
    href: string;
    badge?: { value: string | number } | null;
    actionLabel?: string;
    urgent?: boolean;
  }[] = [
    {
      icon: Briefcase, label: 'Minhas Obras',
      href: '/client/projects',
      badge: activeProjects.length > 0 ? { value: activeProjects.length } : null,
    },
    {
      icon: Phone, label: 'Chamadas',
      href: '/client/calls',
      actionLabel: 'Solicitar',
    },
    {
      icon: Users, label: 'Equipe Técnica',
      href: '/client/team',
    },
    {
      icon: FolderOpen, label: 'Documentos',
      href: '/client/documents',
      actionLabel: 'Enviar',
    },
    {
      icon: Calendar, label: 'Cronograma',
      href: '/client/timeline',
    },
  ];

  if (totalPendingApprovals > 0) {
    actions.unshift({
      icon: CheckSquare, label: 'Aprovações',
      href: approvalsHref,
      badge: { value: totalPendingApprovals },
      urgent: true,
    });
  }

  return (
    <div className="flex flex-col gap-2 min-h-0">
      <h2 className="text-muted-foreground/60" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', paddingLeft: 2 }}>
        Acesso rápido
      </h2>
      <div className="overflow-hidden w-full flex flex-col gap-1.5">
        {actions.map((action, i) => (
          <motion.div
            key={action.label}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={rowVariants}
          >
            <Link
              to={action.href}
              className={`group relative flex items-center gap-3.5 overflow-hidden transition-all duration-200 active:scale-[0.985] bg-card border hover:shadow-sm hover:-translate-y-px ${
                action.urgent
                  ? 'border-primary/30 hover:border-primary/50'
                  : 'border-border hover:border-border/80'
              }`}
              style={{
                padding: '13px 16px',
                borderRadius: 6,
              }}
            >
              {/* Urgent accent */}
              {action.urgent && (
                <div
                  className="absolute left-0 top-0 bottom-0"
                  style={{ width: 2, background: 'hsl(var(--primary))' }}
                />
              )}

              {/* Icon */}
              <div
                className={`flex items-center justify-center shrink-0 ${action.urgent ? 'bg-primary/8' : 'bg-secondary'}`}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 6,
                }}
              >
                <action.icon
                  className={action.urgent ? 'text-primary' : 'text-foreground'}
                  style={{ width: 18, height: 18, strokeWidth: 1.8 }}
                />
              </div>

              {/* Label */}
              <div className="flex-1 min-w-0">
                <span className={`text-foreground ${action.urgent ? 'font-semibold' : ''}`} style={{ fontSize: 13, fontWeight: action.urgent ? 600 : 500, display: 'block' }}>
                  {action.label}
                </span>
              </div>

              {/* Badge */}
              {action.badge && (
                <span
                  className={`shrink-0 tabular-nums ${
                    action.urgent
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground'
                  }`}
                  style={{
                    fontSize: action.urgent ? 11 : 13,
                    fontWeight: 700,
                    ...(action.urgent ? { padding: '2px 8px', borderRadius: 6 } : {}),
                  }}
                >
                  {action.badge.value}
                </span>
              )}

              {/* Action button */}
              {action.actionLabel && (
                <div
                  className="shrink-0 transition-all duration-150 group-hover:scale-[1.03] bg-secondary hover:bg-accent text-foreground"
                  style={{
                    borderRadius: 6,
                    padding: '5px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {action.actionLabel}
                </div>
              )}

              {/* Arrow if no badge or action */}
              {!action.badge && !action.actionLabel && (
                <ChevronRight className="text-muted-foreground/40 transition-transform duration-150 group-hover:translate-x-0.5" style={{ width: 14, height: 14 }} />
              )}
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
