import { Link } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { useProjectStore, getStoreProjects, getProjectStages, getProjectUpdates, getStoreCalls, getStoreStages } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { usePresence } from '@/hooks/usePresence';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { OperationalInsight } from '@/components/OperationalInsight';
import { StageProgress } from '@/components/StageProgress';
import { StatusBadge } from '@/components/StatusBadge';
import { DashboardHero } from '@/components/client-dashboard/DashboardHero';
import { DashboardKpiStrip } from '@/components/client-dashboard/DashboardKpiStrip';
import { DashboardCommandStrip } from '@/components/client-dashboard/DashboardCommandStrip';
import { DashboardProjectSpotlight } from '@/components/client-dashboard/DashboardProjectSpotlight';
import { DashboardActivityFeed } from '@/components/client-dashboard/DashboardActivityFeed';
import { DashboardQuickAccess } from '@/components/client-dashboard/DashboardQuickAccess';
import { differenceInCalendarDays, isAfter, addDays } from 'date-fns';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const ClientDashboard = () => {
  useProjectStore();
  useChecklistStore();
  const { profile, user } = useAuth();
  const onlineUsers = usePresence(user?.id);

  const projects = getStoreProjects();
  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const allStages = getStoreStages();

  // Recent updates across all projects (client-visible)
  const allUpdates = projects.flatMap(p => {
    const updates = getProjectUpdates(p.id).filter(u => u.isClientVisible);
    return updates.map(u => ({ ...u, projectName: p.name }));
  });
  const recentUpdates = allUpdates
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Upcoming calls (next 14 days)
  const now = new Date();
  const twoWeeksLater = addDays(now, 14);
  const allCalls = getStoreCalls();
  const upcomingCalls = allCalls
    .filter(c => c.status === 'scheduled' && isAfter(new Date(c.date), now) && !isAfter(new Date(c.date), twoWeeksLater))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  // Deadlines
  const deadlines = activeProjects
    .map(p => ({ name: p.name, id: p.id, deadline: p.deadline, daysLeft: differenceInCalendarDays(new Date(p.deadline), now) }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  // Pending approvals
  const totalPendingApprovals = usePendingApprovalsCount();

  // Last completed stage
  const completedStages = allStages
    .filter(s => s.status === 'completed' && activeProjects.some(p => {
      const pStages = getProjectStages(p.id);
      return pStages.some(ps => ps.id === s.id);
    }))
    .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());

  const lastCompletedStage = completedStages[0];
  const lastCompletedProject = lastCompletedStage
    ? activeProjects.find(p => getProjectStages(p.id).some(s => s.id === lastCompletedStage.id))
    : null;

  const firstName = profile?.full_name?.split(' ')[0] || 'Usuário';
  const onlineCount = onlineUsers.size > 0 ? onlineUsers.size - 1 : 0;

  // Average progress
  const avgProgress = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((sum, p) => sum + getProjectProgressWithChecklist(p.id), 0) / activeProjects.length)
    : 0;

  // Nearest deadline
  const nearestDeadline = deadlines[0];

  // Spotlight project: most urgent (least days left) or single project
  const spotlightProject = activeProjects.length === 1
    ? activeProjects[0]
    : activeProjects.sort((a, b) => differenceInCalendarDays(new Date(a.deadline), now) - differenceInCalendarDays(new Date(b.deadline), now))[0];

  const otherProjects = activeProjects.filter(p => p.id !== spotlightProject?.id);

  // Unified activity feed: updates + completed stages + upcoming calls
  const activityItems: { id: string; type: 'update' | 'stage' | 'call'; title: string; subtitle: string; date: string; tone: 'neutral' | 'positive' | 'info' }[] = [];

  recentUpdates.forEach(u => {
    activityItems.push({
      id: u.id,
      type: 'update',
      title: u.title,
      subtitle: u.projectName,
      date: u.createdAt,
      tone: 'neutral',
    });
  });

  if (lastCompletedStage && lastCompletedProject) {
    activityItems.push({
      id: lastCompletedStage.id,
      type: 'stage',
      title: `Etapa concluída: ${lastCompletedStage.name}`,
      subtitle: lastCompletedProject.name,
      date: lastCompletedStage.endDate,
      tone: 'positive',
    });
  }

  upcomingCalls.forEach(c => {
    activityItems.push({
      id: c.id,
      type: 'call',
      title: c.title,
      subtitle: format(new Date(c.date), "dd MMM · HH:mm", { locale: ptBR }),
      date: c.date,
      tone: 'info',
    });
  });

  // Sort by date desc, limit to 5
  const sortedActivity = activityItems
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const isAllCalm = recentUpdates.length === 0 && upcomingCalls.length === 0 && deadlines.every(d => d.daysLeft > 30) && totalPendingApprovals === 0;

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* 1. Hero Block */}
      <DashboardHero
        firstName={firstName}
        activeProjectsCount={activeProjects.length}
        totalPendingApprovals={totalPendingApprovals}
        recentUpdatesCount={recentUpdates.length}
        allStages={allStages}
        activeProjects={activeProjects}
        onlineCount={onlineCount}
      />

      {/* 2. KPI Strip */}
      {activeProjects.length > 0 && (
        <DashboardKpiStrip
          activeCount={activeProjects.length}
          avgProgress={avgProgress}
          nearestDeadline={nearestDeadline}
          pendingApprovals={totalPendingApprovals}
        />
      )}

      {/* 3. Command Strip */}
      <DashboardCommandStrip
        totalPendingApprovals={totalPendingApprovals}
        isAllCalm={isAllCalm}
        activeProjects={activeProjects}
      />

      {/* 4. Project Spotlight */}
      {spotlightProject && (
        <DashboardProjectSpotlight
          project={spotlightProject}
          otherProjects={otherProjects}
          now={now}
        />
      )}

      {/* 5. Activity Feed + Quick Access side by side on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3">
          <DashboardActivityFeed items={sortedActivity} />
        </div>
        <div className="lg:col-span-2">
          <DashboardQuickAccess
            activeProjects={activeProjects}
            totalPendingApprovals={totalPendingApprovals}
          />
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
