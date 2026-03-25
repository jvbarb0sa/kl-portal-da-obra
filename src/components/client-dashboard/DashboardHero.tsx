import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { addDays } from 'date-fns';
import { getProjectStages } from '@/stores/projectStore';
import type { Stage } from '@/types';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getContextualSubtitle(
  activeProjects: { name: string; id: string }[],
  allStages: Stage[],
  recentUpdatesCount: number,
  totalPendingApprovals: number,
): string {
  const now = new Date();
  const oneWeekAgo = addDays(now, -7);

  const recentCompletions = allStages.filter(
    s => s.status === 'completed' && s.endDate && new Date(s.endDate) >= oneWeekAgo
  );

  if (totalPendingApprovals > 0) {
    return `Você tem ${totalPendingApprovals} ${totalPendingApprovals === 1 ? 'aprovação pendente' : 'aprovações pendentes'} para revisar.`;
  }

  if (recentCompletions.length > 0) {
    const latest = recentCompletions[0];
    const project = activeProjects.find(p => {
      const stages = getProjectStages(p.id);
      return stages.some(s => s.id === latest.id);
    });
    if (project) {
      return `A etapa "${latest.name}" de ${project.name} foi concluída recentemente.`;
    }
  }

  if (recentUpdatesCount > 0) {
    return `${recentUpdatesCount} ${recentUpdatesCount === 1 ? 'atualização recente' : 'atualizações recentes'} nas suas obras.`;
  }

  if (activeProjects.length === 0) return 'Nenhuma obra ativa no momento.';
  return `Você tem ${activeProjects.length} ${activeProjects.length === 1 ? 'obra ativa' : 'obras ativas'}.`;
}

interface DashboardHeroProps {
  firstName: string;
  activeProjectsCount: number;
  totalPendingApprovals: number;
  recentUpdatesCount: number;
  allStages: Stage[];
  activeProjects: { name: string; id: string }[];
  onlineCount: number;
}

export function DashboardHero({
  firstName,
  totalPendingApprovals,
  recentUpdatesCount,
  allStages,
  activeProjects,
  onlineCount,
}: DashboardHeroProps) {
  const subtitle = getContextualSubtitle(activeProjects, allStages, recentUpdatesCount, totalPendingApprovals);
  const today = format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR });

  return (
    <div className="surface-hero px-6 py-5 md:px-7 md:py-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/40 mb-2">
        {today}
      </p>
      <h1 className="text-2xl md:text-[28px] font-bold text-foreground tracking-tight leading-tight">
        {getGreeting()}, {firstName}
      </h1>
      <p className="text-[13px] text-muted-foreground/60 mt-1.5 max-w-lg">{subtitle}</p>

      {onlineCount > 0 && (
        <div className="flex items-center gap-2 mt-4">
          <div className="h-2 w-2 rounded-full bg-status-success animate-pulse" />
          <p className="text-[11px] text-muted-foreground/50">
            <span className="font-medium text-foreground/70">{onlineCount}</span>{' '}
            {onlineCount === 1 ? 'profissional online' : 'profissionais online'}
          </p>
        </div>
      )}
    </div>
  );
}
