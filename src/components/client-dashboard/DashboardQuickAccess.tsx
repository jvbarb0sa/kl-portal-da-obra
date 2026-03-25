import { Link } from 'react-router-dom';
import { Camera, Phone, Calendar, ShieldCheck } from 'lucide-react';
import type { Project } from '@/types';

interface DashboardQuickAccessProps {
  activeProjects: Project[];
  totalPendingApprovals: number;
}

interface QuickAction {
  icon: typeof Camera;
  label: string;
  description: string;
  href: string;
  show: boolean;
}

export function DashboardQuickAccess({ activeProjects, totalPendingApprovals }: DashboardQuickAccessProps) {
  if (activeProjects.length === 0) return null;

  const galleryHref = activeProjects.length === 1
    ? `/client/projects/${activeProjects[0].id}?tab=gallery`
    : '/client/projects';

  const approvalsHref = activeProjects.length === 1
    ? `/client/projects/${activeProjects[0].id}?tab=approvals`
    : '/client/projects';

  const actions: QuickAction[] = [
    {
      icon: ShieldCheck,
      label: `Aprovações${totalPendingApprovals > 0 ? ` (${totalPendingApprovals})` : ''}`,
      description: 'Revisar pendências',
      href: approvalsHref,
      show: totalPendingApprovals > 0,
    },
    {
      icon: Camera,
      label: 'Galeria',
      description: 'Fotos da obra',
      href: galleryHref,
      show: true,
    },
    {
      icon: Phone,
      label: 'Chamadas',
      description: 'Agendar e ver',
      href: '/client/calls',
      show: true,
    },
    {
      icon: Calendar,
      label: 'Cronograma',
      description: 'Timeline completa',
      href: '/client/timeline',
      show: true,
    },
  ];

  const visibleActions = actions.filter(a => a.show);

  return (
    <div className="panel p-5">
      <h2 className="text-[13px] font-bold uppercase tracking-[0.06em] text-muted-foreground/50 mb-4">
        Acesso rápido
      </h2>
      <div className="grid grid-cols-2 gap-2.5">
        {visibleActions.map(action => (
          <Link
            key={action.label}
            to={action.href}
            className="group flex flex-col items-center gap-2 px-3 py-4 rounded-xl border border-border/60 bg-card hover:border-primary/30 transition-colors text-center"
          >
            <div className="h-10 w-10 rounded-xl bg-accent flex items-center justify-center">
              <action.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-foreground">{action.label}</p>
              <p className="text-[10px] text-muted-foreground/50">{action.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
