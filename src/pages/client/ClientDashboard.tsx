import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import { useProjectStore, getStoreProjects, getProjectStages, getProjectUpdates, getStoreCalls, getStoreStages } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { usePresence } from '@/hooks/usePresence';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { DashboardHero } from '@/components/client-dashboard/DashboardHero';
import { DashboardKpiStrip } from '@/components/client-dashboard/DashboardKpiStrip';
import { DashboardCommandStrip } from '@/components/client-dashboard/DashboardCommandStrip';
import { DashboardProjectSpotlight } from '@/components/client-dashboard/DashboardProjectSpotlight';
import { DashboardActivityFeed } from '@/components/client-dashboard/DashboardActivityFeed';
import { DashboardQuickAccess } from '@/components/client-dashboard/DashboardQuickAccess';
import { differenceInCalendarDays, isAfter, addDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.26, delay, ease: 'easeOut' } },
});

const heroFade = {
  initial: { opacity: 0, y: -12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

const ClientDashboard = () => {
  useProjectStore();
  useChecklistStore();
  const { profile, user } = useAuth();
  const onlineUsers = usePresence(user?.id);

  const projects = getStoreProjects();
  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const allStages = getStoreStages();

  const allUpdates = projects.flatMap(p => {
    const updates = getProjectUpdates(p.id).filter(u => u.isClientVisible);
    return updates.map(u => ({ ...u, projectName: p.name }));
  });
  const recentUpdates = allUpdates
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const now = new Date();
  const twoWeeksLater = addDays(now, 14);
  const allCalls = getStoreCalls();
  const upcomingCalls = allCalls
    .filter(c => c.status === 'scheduled' && isAfter(new Date(c.date), now) && !isAfter(new Date(c.date), twoWeeksLater))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const deadlines = activeProjects
    .map(p => ({ name: p.name, id: p.id, deadline: p.deadline, daysLeft: differenceInCalendarDays(new Date(p.deadline), now) }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const totalPendingApprovals = usePendingApprovalsCount();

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

  const avgProgress = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((sum, p) => sum + getProjectProgressWithChecklist(p.id), 0) / activeProjects.length)
    : 0;

  const nearestDeadline = deadlines[0];

  const spotlightProject = activeProjects.length === 1
    ? activeProjects[0]
    : activeProjects.sort((a, b) => differenceInCalendarDays(new Date(a.deadline), now) - differenceInCalendarDays(new Date(b.deadline), now))[0];

  const otherProjects = activeProjects.filter(p => p.id !== spotlightProject?.id);

  const activityItems: { id: string; type: 'update' | 'stage' | 'call'; title: string; subtitle: string; date: string; tone: 'neutral' | 'positive' | 'info' }[] = [];

  recentUpdates.forEach(u => {
    activityItems.push({ id: u.id, type: 'update', title: u.title, subtitle: u.projectName, date: u.createdAt, tone: 'neutral' });
  });

  if (lastCompletedStage && lastCompletedProject) {
    activityItems.push({
      id: lastCompletedStage.id, type: 'stage',
      title: `Etapa concluída: ${lastCompletedStage.name}`,
      subtitle: lastCompletedProject.name, date: lastCompletedStage.endDate, tone: 'positive',
    });
  }

  upcomingCalls.forEach(c => {
    activityItems.push({
      id: c.id, type: 'call', title: c.title,
      subtitle: format(new Date(c.date), "dd MMM · HH:mm", { locale: ptBR }),
      date: c.date, tone: 'info',
    });
  });

  const sortedActivity = activityItems
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const isAllCalm = recentUpdates.length === 0 && upcomingCalls.length === 0 && deadlines.every(d => d.daysLeft > 30) && totalPendingApprovals === 0;

  const approvalsHref = activeProjects.length === 1
    ? `/client/projects/${activeProjects[0]?.id}?tab=approvals`
    : '/client/projects';

  return (
    <div style={{ background: '#f4f6f9', minHeight: '100%', width: '100%', maxWidth: '100%' }}>
      <div style={{ width: '100%', maxWidth: '100%', padding: '28px 32px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Hero */}
        <motion.div {...heroFade} className="w-full max-w-full">
          <DashboardHero
            firstName={firstName}
            activeProjectsCount={activeProjects.length}
            totalPendingApprovals={totalPendingApprovals}
            recentUpdatesCount={recentUpdates.length}
            allStages={allStages}
            activeProjects={activeProjects}
            onlineCount={onlineCount}
            avgProgress={avgProgress}
            nearestDeadlineDays={nearestDeadline?.daysLeft}
            approvalsHref={approvalsHref}
          />
        </motion.div>

        {/* KPIs */}
        {activeProjects.length > 0 && (
          <motion.div {...fade(0.08)} className="w-full max-w-full">
            <DashboardKpiStrip
              activeCount={activeProjects.length}
              avgProgress={avgProgress}
              nearestDeadline={nearestDeadline}
              pendingApprovals={totalPendingApprovals}
            />
          </motion.div>
        )}

        {/* Command */}
        <motion.div {...fade(0.18)} className="w-full max-w-full">
          <DashboardCommandStrip
            totalPendingApprovals={totalPendingApprovals}
            isAllCalm={isAllCalm}
            activeProjects={activeProjects}
          />
        </motion.div>

        {/* Spotlight */}
        {spotlightProject && (
          <motion.div {...fade(0.3)} className="w-full max-w-full">
            <DashboardProjectSpotlight
              project={spotlightProject}
              otherProjects={otherProjects}
              now={now}
            />
          </motion.div>
        )}

        {/* Activity + Quick Access */}
        <motion.div {...fade(0.4)} className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 w-full max-w-full" style={{ width: '100%', maxWidth: '100%' }}>
          <DashboardActivityFeed items={sortedActivity} />
          <DashboardQuickAccess
            activeProjects={activeProjects}
            totalPendingApprovals={totalPendingApprovals}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default ClientDashboard;
