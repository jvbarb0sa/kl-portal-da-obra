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
    <div
      className="relative overflow-hidden bg-card border border-border"
      style={{ borderRadius: 16 }}
    >
      <div
        className="h-[1.5px]"
        style={{ background: 'linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)' }}
      />
      <div className="px-6 py-5 md:px-7 md:py-6">
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#a0aec0', marginBottom: 8 }}>
          {today}
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#0d1829', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
          {getGreeting()}, {firstName}
        </h1>
        <p style={{ fontSize: 13, color: '#718096', marginTop: 6, maxWidth: 512 }}>{subtitle}</p>

        {onlineCount > 0 && (
          <div className="flex items-center gap-2 mt-4">
            <div className="h-2 w-2 rounded-full animate-pulse" style={{ background: '#10b981' }} />
            <p style={{ fontSize: 11, color: '#a0aec0' }}>
              <span style={{ fontWeight: 600, color: '#4a5568' }}>{onlineCount}</span>{' '}
              {onlineCount === 1 ? 'profissional online' : 'profissionais online'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
