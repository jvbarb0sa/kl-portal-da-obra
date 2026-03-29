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
      bg: '#fffbeb', color: '#f59e0b',
      badge: totalPendingApprovals > 0 ? totalPendingApprovals : null,
    },
    {
      icon: Phone, label: 'Chamadas', sub: undefined,
      href: '/client/calls',
      bg: '#eff6ff', color: '#3b82f6',
      badge: null,
    },
    {
      icon: Calendar, label: 'Cronograma', sub: undefined,
      href: '/client/timeline',
      bg: '#f0fdf4', color: '#10b981',
      badge: null,
    },
    {
      icon: FolderOpen, label: 'Documentos', sub: undefined,
      href: '/client/documents',
      bg: '#f5f3ff', color: '#8b5cf6',
      badge: null,
    },
  ];

  return (
    <div className="flex flex-col gap-2 min-h-0">
      <h2 style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#a0aec0', letterSpacing: '0.07em', paddingLeft: 2 }}>
        Acesso rápido
      </h2>
      <div className="bg-white overflow-hidden w-full" style={{ border: '1px solid #e2e8f0', borderRadius: 14 }}>
        {/* List */}
        <div style={{ padding: 8 }}>
          {actions.map(action => (
            <Link
              key={action.label}
              to={action.href}
              className="flex items-center gap-3 transition-all duration-150"
              style={{ padding: '13px 14px', borderRadius: 10 }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = '#f4f6f9';
                el.style.transform = 'scale(1.01)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = 'transparent';
                el.style.transform = 'scale(1)';
              }}
            >
              <div
                className="flex items-center justify-center shrink-0"
                style={{ width: 40, height: 40, borderRadius: 10, background: action.bg }}
              >
                <action.icon style={{ width: 17, height: 17, color: action.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0d1829', display: 'block' }}>
                  {action.label}
                </span>
                {action.sub && (
                  <span style={{ fontSize: 11, color: '#a0aec0', display: 'block' }}>{action.sub}</span>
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
                <ChevronRight style={{ width: 14, height: 14, color: '#cbd5e1' }} />
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
