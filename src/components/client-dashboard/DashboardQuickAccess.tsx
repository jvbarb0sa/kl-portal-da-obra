import { Link } from 'react-router-dom';
import { Phone, Calendar, CheckSquare, ChevronRight } from 'lucide-react';
import type { Project } from '@/types';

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
      icon: CheckSquare, label: 'Aprovações', href: approvalsHref,
      bg: '#fffbeb', color: '#f59e0b',
      badge: totalPendingApprovals > 0 ? totalPendingApprovals : null,
      show: true,
    },
    {
      icon: Phone, label: 'Chamadas', href: '/client/calls',
      bg: '#eff6ff', color: '#3b82f6',
      badge: null, show: true,
    },
    {
      icon: Calendar, label: 'Cronograma', href: '/client/timeline',
      bg: '#f0fdf4', color: '#10b981',
      badge: null, show: true,
    },
  ].filter(a => a.show);

  return (
    <div className="bg-white overflow-hidden w-full max-w-full" style={{ width: '100%', maxWidth: '100%', border: '1px solid #e2e8f0', borderRadius: 14 }}>
      {/* Header */}
      <div style={{ padding: '16px 20px 14px', borderBottom: '1px solid #f1f5f9' }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#0d1829' }}>Acesso rápido</p>
      </div>

      {/* List */}
      <div style={{ padding: 6 }}>
        {actions.map(action => (
          <Link
            key={action.label}
            to={action.href}
            className="flex items-center gap-3 transition-colors duration-100"
            style={{ padding: '11px 14px', borderRadius: 10 }}
            onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = '#f4f6f9'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; }}
          >
            <div
              className="flex items-center justify-center shrink-0"
              style={{ width: 36, height: 36, borderRadius: 10, background: action.bg }}
            >
              <action.icon style={{ width: 16, height: 16, color: action.color }} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0d1829', flex: 1 }}>
              {action.label}
            </span>
            {action.badge ? (
              <span
                className="flex items-center justify-center"
                style={{
                  minWidth: 20, height: 20, borderRadius: 10,
                  background: '#f59e0b', color: '#fff',
                  fontSize: 11, fontWeight: 700, padding: '0 5px',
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
  );
}
