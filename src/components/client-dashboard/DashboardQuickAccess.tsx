import { Link } from 'react-router-dom';
import type { Project } from '@/types';
import { Calendar, ChevronRight, CheckSquare, FolderOpen, Phone, Users, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardQuickAccessProps {
  activeProjects: Project[];
  totalPendingApprovals: number;
}

const rowVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { type: 'spring', stiffness: 260, damping: 24, delay: i * 0.06 },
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
    badge?: { text: string; value: string | number } | null;
    actionLabel?: string;
  }[] = [
    {
      icon: Briefcase, label: 'Minhas Obras',
      href: '/client/projects',
      badge: activeProjects.length > 0 ? { text: 'OBRAS', value: activeProjects.length } : null,
    },
    {
      icon: Phone, label: 'Chamadas',
      href: '/client/calls',
      actionLabel: 'Solicitar',
    },
    {
      icon: Users, label: 'Equipe Técnica',
      href: '/client/team',
      badge: { text: 'PROFISSIONAIS', value: 3 },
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
      badge: { text: 'PENDENTES', value: totalPendingApprovals },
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
              className="group relative flex items-center gap-3.5 overflow-hidden transition-all duration-200 active:scale-[0.985] bg-card border border-border hover:border-border/80 hover:shadow-sm"
              style={{
                padding: '14px 16px',
                borderRadius: 14,
              }}
            >
              {/* Icon */}
              <div
                className="flex items-center justify-center shrink-0 bg-black-haze-50"
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                }}
              >
                <action.icon className="text-foreground" style={{ width: 20, height: 20, strokeWidth: 1.8 }} />
              </div>

              {/* Label */}
              <div className="flex-1 min-w-0 relative">
                <span className="text-foreground" style={{ fontSize: 13, fontWeight: 600, display: 'block' }}>
                  {action.label}
                </span>
              </div>

              {/* Badge chip */}
              {action.badge && (
                <div
                  className="shrink-0 flex items-center gap-1.5 relative bg-black-haze-50 border border-border"
                  style={{
                    borderRadius: 12,
                    padding: '5px 12px',
                  }}
                >
                  <span className="text-muted-foreground" style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {action.badge.text}
                  </span>
                  <span className="text-foreground" style={{ fontSize: 13, fontWeight: 700 }}>
                    {action.badge.value}
                  </span>
                </div>
              )}

              {/* Action button */}
              {action.actionLabel && (
                <div
                  className="shrink-0 relative transition-all duration-150 group-hover:scale-[1.03] bg-black-haze-50 hover:bg-accent text-foreground"
                  style={{
                    borderRadius: 10,
                    padding: '6px 14px',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {action.actionLabel}
                </div>
              )}

              {/* Arrow if no badge or action */}
              {!action.badge && !action.actionLabel && (
                <ChevronRight className="relative text-muted-foreground" style={{ width: 14, height: 14 }} />
              )}
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
