import { Link } from 'react-router-dom';
import type { Project } from '@/types';
import { Calendar, ChevronRight, CheckSquare, FolderOpen, Phone } from 'lucide-react';

interface DashboardQuickAccessProps {
  activeProjects: Project[];
  totalPendingApprovals: number;
}

export function DashboardQuickAccess({ activeProjects, totalPendingApprovals }: DashboardQuickAccessProps) {
  if (activeProjects.length === 0) return null;

  const approvalsHref = activeProjects.length === 1
    ? `/client/projects/${activeProjects[0].id}?tab=approvals`
    : '/client/projects';

  const actions = [
    {
      icon: CheckSquare, label: 'Aprovações', sub: totalPendingApprovals > 0 ? 'Pendentes' : undefined,
      href: approvalsHref,
      bg: 'rgba(245,158,11,0.08)', color: '#f59e0b',
      badge: totalPendingApprovals > 0 ? totalPendingApprovals : null,
    },
    {
      icon: Phone, label: 'Chamadas', sub: undefined,
      href: '/client/calls',
      bg: 'rgba(59,130,246,0.08)', color: '#3b82f6',
      badge: null,
    },
    {
      icon: Calendar, label: 'Cronograma', sub: undefined,
      href: '/client/timeline',
      bg: 'rgba(16,185,129,0.08)', color: '#10b981',
      badge: null,
    },
    {
      icon: FolderOpen, label: 'Documentos', sub: undefined,
      href: '/client/documents',
      bg: 'rgba(139,92,246,0.08)', color: '#8b5cf6',
      badge: null,
    },
  ];

  return (
    <div className="flex flex-col gap-2 min-h-0">
      <h2 className="text-muted-foreground/60" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', paddingLeft: 2 }}>
        Acesso rápido
      </h2>
      <div className="bg-card border border-border overflow-hidden w-full" style={{ borderRadius: 14 }}>
        <div style={{ padding: 8 }}>
          {actions.map(action => (
            <Link
              key={action.label}
              to={action.href}
              className="flex items-center gap-3 transition-all duration-150 hover:bg-accent"
              style={{ padding: '13px 14px', borderRadius: 10 }}
            >
              <div
                className="flex items-center justify-center shrink-0 dark:opacity-80"
                style={{ width: 40, height: 40, borderRadius: 10, background: action.bg }}
              >
                <action.icon style={{ width: 17, height: 17, color: action.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-foreground" style={{ fontSize: 13, fontWeight: 600, display: 'block' }}>
                  {action.label}
                </span>
                {action.sub && (
                  <span className="text-muted-foreground/60" style={{ fontSize: 11, display: 'block' }}>{action.sub}</span>
                )}
              </div>
              {action.badge ? (
                <span
                  className="flex items-center justify-center animate-pulse"
                  style={{
                    minWidth: 22, height: 22, borderRadius: 11,
                    background: '#f59e0b', color: '#fff',
                    fontSize: 11, fontWeight: 700, padding: '0 6px',
                  }}
                >
                  {action.badge}
                </span>
              ) : (
                <ChevronRight className="text-muted-foreground/40" style={{ width: 14, height: 14 }} />
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
