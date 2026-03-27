import { Link } from 'react-router-dom';
import { Bell, ArrowRight } from 'lucide-react';
import type { Project } from '@/types';

interface DashboardCommandStripProps {
  totalPendingApprovals: number;
  isAllCalm: boolean;
  activeProjects: Project[];
}

export function DashboardCommandStrip({ totalPendingApprovals, activeProjects }: DashboardCommandStripProps) {
  if (totalPendingApprovals <= 0) return null;

  const href = activeProjects.length === 1
    ? `/client/projects/${activeProjects[0].id}?tab=approvals`
    : '/client/projects';

  return (
    <Link
      to={href}
      className="group flex items-center gap-3.5 transition-colors duration-[180ms] w-full max-w-full"
      style={{
        width: '100%',
        maxWidth: '100%',
        borderRadius: 12,
        padding: '14px 20px',
        background: '#fffbeb',
        border: '1px solid #fde68a',
        cursor: 'pointer',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = '#f59e0b'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = '#fde68a'; }}
    >
      <div
        className="flex items-center justify-center shrink-0"
        style={{ width: 36, height: 36, borderRadius: 10, background: '#fff3c4' }}
      >
        <Bell className="h-[18px] w-[18px]" style={{ color: '#f59e0b' }} />
      </div>
      <div className="flex-1 min-w-0">
        <p style={{ fontSize: 14, fontWeight: 600, color: '#92400e' }}>
          {totalPendingApprovals} {totalPendingApprovals === 1 ? 'aprovação aguardando' : 'aprovações aguardando'} sua decisão
        </p>
        <p style={{ fontSize: 12, color: '#a16207', marginTop: 1 }}>
          Clique para revisar
        </p>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" style={{ color: '#f59e0b' }} />
    </Link>
  );
}
