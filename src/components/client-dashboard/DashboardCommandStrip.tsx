import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import type { Project } from '@/types';

interface DashboardCommandStripProps {
  totalPendingApprovals: number;
  isAllCalm: boolean;
  activeProjects: Project[];
}

export function DashboardCommandStrip({ totalPendingApprovals, isAllCalm, activeProjects }: DashboardCommandStripProps) {
  if (totalPendingApprovals > 0) {
    const href = activeProjects.length === 1
      ? `/client/projects/${activeProjects[0].id}?tab=approvals`
      : '/client/projects';

    return (
      <Link
        to={href}
        className="group panel flex items-center gap-4 px-5 py-4 border-l-[3px] border-l-status-warning hover:border-l-primary transition-colors"
      >
        <div className="h-10 w-10 rounded-xl bg-status-warning/10 flex items-center justify-center shrink-0">
          <ShieldCheck className="h-5 w-5 text-status-warning" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-bold text-foreground">
            {totalPendingApprovals} {totalPendingApprovals === 1 ? 'aprovação aguardando' : 'aprovações aguardando'} sua decisão
          </p>
          <p className="text-[11px] text-muted-foreground/60 mt-0.5">Toque para revisar e responder</p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-colors shrink-0" />
      </Link>
    );
  }

  if (isAllCalm && activeProjects.length > 0) {
    return (
      <div className="panel flex items-center gap-3.5 px-5 py-4 border-l-[3px] border-l-status-success/40">
        <CheckCircle2 className="h-4.5 w-4.5 text-status-success shrink-0" />
        <div>
          <p className="text-[13px] font-medium text-foreground">Tudo em dia com suas obras</p>
          <p className="text-[11px] text-muted-foreground/50">Sem pendências ou prazos urgentes.</p>
        </div>
      </div>
    );
  }

  return null;
}
