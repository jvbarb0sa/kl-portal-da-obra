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
      icon: CheckSquare, label: 'Aprovações', sub: totalPendingApprovals > 0 ? `${totalPendingApprovals} pendente${totalPendingApprovals > 1 ? 's' : ''}` : 'Em dia',
      href: approvalsHref,
      bg: totalPendingApprovals > 0 ? '#fef3c7' : '#fffbeb', color: '#f59e0b',
      badge: totalPendingApprovals > 0 ? totalPendingApprovals : null,
    },
    {
      icon: Phone, label: 'Chamadas', sub: 'Agendar & histórico',
      href: '/client/calls',
      bg: '#eff6ff', color: '#3b82f6',
      badge: null,
    },
    {
      icon: Calendar, label: 'Cronograma', sub: 'Prazos & marcos',
      href: '/client/timeline',
      bg: '#f0fdf4', color: '#10b981',
      badge: null,
    },
    {
      icon: FolderOpen, label: 'Documentos', sub: 'Contratos & plantas',
      href: '/client/documents',
      bg: '#f5f3ff', color: '#8b5cf6',
      badge: null,
    },
  ];

  return (
    <div className="bg-white overflow-hidden w-full" style={{ border: '1px solid #e2e8f0', borderRadius: 14 }}>
      {/* Header */}
      <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid #f1f5f9' }}>
        <p style={{ fontSize: 15, fontWeight: 600, color: '#0d1829' }}>Acesso rápido</p>
      </div>

      {/* List */}
      <div style={{ padding: 8 }}>
        {actions.map(action => (
          <Link
            key={action.label}
            to={action.href}
            className="flex items-center gap-3 transition-colors duration-100"
            style={{ padding: '12px 14px', borderRadius: 10 }}
            onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = '#f4f6f9'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; }}
          >
            <div
              className="flex items-center justify-center shrink-0"
              style={{ width: 38, height: 38, borderRadius: 10, background: action.bg }}
            >
              <action.icon style={{ width: 16, height: 16, color: action.color }} />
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
