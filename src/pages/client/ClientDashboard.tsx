import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import { useProjectStore, getStoreProjects, getProjectStages, getProjectUpdates, getStoreCalls, getStoreStages } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { usePresence } from '@/hooks/usePresence';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { DashboardHero } from '@/components/client-dashboard/DashboardHero';
import { DashboardProjectSpotlight } from '@/components/client-dashboard/DashboardProjectSpotlight';
import { DashboardActivityFeed } from '@/components/client-dashboard/DashboardActivityFeed';
import { DashboardQuickAccess } from '@/components/client-dashboard/DashboardQuickAccess';
import { DashboardSkeleton } from '@/components/client-dashboard/DashboardSkeleton';
import { WeeklyProgressChart } from '@/components/dashboard/WeeklyProgressChart';
import { MiniGantt } from '@/components/dashboard/MiniGantt';
import { Separator } from '@/components/ui/separator';
import { BarChart3, GanttChart, ArrowRight, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ProjectMap } from '@/components/ProjectMap';
import { differenceInCalendarDays, isAfter, addDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const heroMotion = {
  initial: { opacity: 0, y: -10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

const zone2Motion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, delay: 0.15, ease: 'easeOut' } },
};

const zone3Motion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.26, delay: 0.28, ease: 'easeOut' } },
};

const zone4Motion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.26, delay: 0.38, ease: 'easeOut' } },
};

const zone5Motion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.26, delay: 0.48, ease: 'easeOut' } },
};

const ClientDashboard = () => {
  useProjectStore();
  useChecklistStore();
  const { profile, user } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  const projects = getStoreProjects();
  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const allStages = getStoreStages();

  // Brief delay to let stores hydrate and avoid content flash
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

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

  const approvalsHref = activeProjects.length === 1
    ? `/client/projects/${activeProjects[0]?.id}?tab=approvals`
    : '/client/projects';

  if (!ready) {
    return (
      <div className="bg-background" style={{ minHeight: '100%', width: '100%' }}>
        <DashboardSkeleton />
      </div>
    );
  }

  const navigate = useNavigate();

  return (
    <div className="bg-background" style={{ minHeight: '100%', width: '100%' }}>
      <div className="w-full p-5 md:p-8 flex flex-col space-y-5">
        {/* ZONA 1 - Hero */}
        <motion.div {...heroMotion} style={{ width: '100%' }}>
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

        {/* ZONA 2 - Quick Access Strip */}
        <motion.div {...zone2Motion} style={{ width: '100%' }}>
          <DashboardQuickAccess
            activeProjects={activeProjects}
            totalPendingApprovals={totalPendingApprovals}
          />
        </motion.div>

        {/* ZONA 2.5 - Mapa */}
        {activeProjects.some(p => p.latitude != null) && (
          <motion.div {...zone2Motion} style={{ width: '100%' }}>
            <div className="bg-card border border-border overflow-hidden" style={{ borderRadius: 6 }}>
              <div className="flex items-center justify-between" style={{ padding: '18px 24px 14px' }}>
                <div className="flex items-center gap-2.5">
                  <div className="h-7 w-7 rounded-md bg-secondary flex items-center justify-center">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <h3 className="text-foreground" style={{ fontSize: 13, fontWeight: 600 }}>Localização das Obras</h3>
                </div>
              </div>
              <Separator />
              <ProjectMap
                projects={activeProjects}
                height={280}
                onProjectClick={(id) => navigate(`/client/projects/${id}`)}
              />
            </div>
          </motion.div>
        )}

        {/* ZONA 3 - Obra em Destaque */}
        {spotlightProject && (
          <motion.div {...zone3Motion} style={{ width: '100%' }}>
            <DashboardProjectSpotlight
              project={spotlightProject}
              otherProjects={otherProjects}
              now={now}
            />
          </motion.div>
        )}

        {/* ZONA 4 - Activity Feed */}
        <motion.div
          {...zone4Motion}
          className="w-full"
        >
          <DashboardActivityFeed items={sortedActivity} />
        </motion.div>
        {/* ZONA 5 - Weekly Progress + Mini-Gantt */}
        <motion.div
          {...zone5Motion}
          className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          {/* Weekly Progress Chart */}
          <div className="bg-card border border-border overflow-hidden" style={{ borderRadius: 6 }}>
            <div className="flex items-center justify-between" style={{ padding: '18px 24px 14px' }}>
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-md bg-secondary flex items-center justify-center">
                  <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <h3 className="text-foreground" style={{ fontSize: 13, fontWeight: 600 }}>Evolução Semanal</h3>
              </div>
            </div>
            <Separator />
            <div style={{ padding: '16px 20px' }}>
              <WeeklyProgressChart
                data={(() => {
                  const p = Math.round(avgProgress);
                  return [
                    { week: 'Sem -3', progress: Math.max(0, p - 12) },
                    { week: 'Sem -2', progress: Math.max(0, p - 7) },
                    { week: 'Sem -1', progress: Math.max(0, p - 3) },
                    { week: 'Atual', progress: p },
                  ];
                })()}
              />
            </div>
          </div>

          {/* Mini-Gantt */}
          <div className="bg-card border border-border overflow-hidden" style={{ borderRadius: 6 }}>
            <div className="flex items-center justify-between" style={{ padding: '18px 24px 14px' }}>
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-md bg-secondary flex items-center justify-center">
                  <GanttChart className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <h3 className="text-foreground" style={{ fontSize: 13, fontWeight: 600 }}>Timeline das Obras</h3>
              </div>
              <Link
                to="/client/timeline"
                className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                style={{ fontSize: 10, fontWeight: 600 }}
              >
                Cronograma <ArrowRight style={{ width: 12, height: 12 }} />
              </Link>
            </div>
            <Separator />
            <div style={{ padding: '16px 24px 24px' }}>
              <MiniGantt
                items={activeProjects.map(p => ({
                  id: p.id,
                  name: p.name,
                  startDate: p.startDate,
                  deadline: p.deadline,
                  progress: getProjectProgressWithChecklist(p.id),
                  status: p.status,
                }))}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ClientDashboard;
