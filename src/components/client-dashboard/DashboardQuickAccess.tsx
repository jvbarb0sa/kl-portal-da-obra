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
    { icon: ShieldCheck, label: `Aprovações${totalPendingApprovals > 0 ? ` (${totalPendingApprovals})` : ''}`, description: 'Revisar pendências', href: approvalsHref, show: totalPendingApprovals > 0 },
    { icon: Camera, label: 'Galeria', description: 'Fotos da obra', href: galleryHref, show: true },
    { icon: Phone, label: 'Chamadas', description: 'Agendar e ver', href: '/client/calls', show: true },
    { icon: Calendar, label: 'Cronograma', description: 'Timeline completa', href: '/client/timeline', show: true },
  ];

  const visibleActions = actions.filter(a => a.show);

  return (
    <div className="surface-support p-5">
      <p className="section-label mb-4">Acesso rápido</p>
      <div className="grid grid-cols-2 gap-2">
        {visibleActions.map(action => (
          <Link
            key={action.label}
            to={action.href}
            className="group flex flex-col items-center gap-2 px-3 py-3.5 rounded-lg border border-border/40 hover:border-primary/25 transition-colors text-center"
          >
            <div className="h-9 w-9 rounded-lg bg-muted/40 flex items-center justify-center">
              <action.icon className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-foreground">{action.label}</p>
              <p className="text-[10px] text-muted-foreground/40">{action.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
