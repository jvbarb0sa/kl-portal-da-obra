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
              className="group relative flex items-center gap-3.5 overflow-hidden transition-all duration-200 active:scale-[0.985]"
              style={{
                padding: '14px 16px',
                borderRadius: 14,
                background: 'linear-gradient(135deg, #e8472a 0%, #c73a22 100%)',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px -6px rgba(200,58,34,0.3)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
            >
              {/* Diagonal stripe texture */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage: `linear-gradient(135deg, transparent 25%, rgba(255,255,255,0.08) 25%, rgba(255,255,255,0.08) 50%, transparent 50%, transparent 75%, rgba(255,255,255,0.08) 75%)`,
                  backgroundSize: '40px 40px',
                }}
              />
              {/* Hover lighten overlay */}
              <div
                className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              />

              {/* Icon — larger icon, perfectly centered */}
              <div
                className="flex items-center justify-center shrink-0"
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.20)',
                }}
              >
                <action.icon style={{ width: 20, height: 20, color: '#ffffff', strokeWidth: 1.8 }} />
              </div>

              {/* Label */}
              <div className="flex-1 min-w-0 relative">
                <span style={{ fontSize: 13, fontWeight: 600, color: '#ffffff', display: 'block' }}>
                  {action.label}
                </span>
              </div>

              {/* Badge chip */}
              {action.badge && (
                <div
                  className="shrink-0 flex items-center gap-1.5 relative"
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    border: '1px solid rgba(255,255,255,0.20)',
                    borderRadius: 12,
                    padding: '5px 12px',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                  }}
                >
                  <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.6)' }}>
                    {action.badge.text}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>
                    {action.badge.value}
                  </span>
                </div>
              )}

              {/* Action button */}
              {action.actionLabel && (
                <div
                  className="shrink-0 relative transition-all duration-150 group-hover:scale-[1.03]"
                  style={{
                    background: 'rgba(255,255,255,0.18)',
                    borderRadius: 10,
                    padding: '6px 14px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#ffffff',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.28)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.18)'; }}
                >
                  {action.actionLabel}
                </div>
              )}

              {/* Arrow if no badge or action */}
              {!action.badge && !action.actionLabel && (
                <ChevronRight className="relative" style={{ width: 14, height: 14, color: 'rgba(255,255,255,0.45)' }} />
              )}
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
