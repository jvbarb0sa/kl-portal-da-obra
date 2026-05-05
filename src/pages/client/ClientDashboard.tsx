import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import { useProjectStore, getStoreProjects, getProjectStages, getProjectUpdates, getStoreCalls, getStoreStages } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { usePresence } from '@/hooks/usePresence';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { DashboardProjectSpotlight } from '@/components/client-dashboard/DashboardProjectSpotlight';
import { DashboardActivityFeed } from '@/components/client-dashboard/DashboardActivityFeed';
import { DashboardQuickAccess } from '@/components/client-dashboard/DashboardQuickAccess';
import { DashboardSkeleton } from '@/components/client-dashboard/DashboardSkeleton';
import { MiniGantt } from '@/components/dashboard/MiniGantt';
import { Separator } from '@/components/ui/separator';
import { GanttChart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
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
      <div className="bg-background min-h-full w-full">
        <DashboardSkeleton />
      </div>
    );
  }


  return (
    <div className="bg-background min-h-full w-full">
      <div className="w-full p-5 md:p-7 flex flex-col gap-5">
        {/* ZONA 1 - Header denso */}
        <motion.header {...heroMotion} className="flex items-baseline justify-between gap-6 flex-wrap">
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold text-foreground tracking-tight">
              Olá, {firstName}
            </h1>
            <p className="text-[11px] text-muted-foreground font-mono-data mt-1">
              {format(now, "EEE, dd MMM", { locale: ptBR })} · {activeProjects.length} {activeProjects.length === 1 ? 'obra ativa' : 'obras ativas'}
              {totalPendingApprovals > 0 && <> · <span className="text-[hsl(var(--status-warning))]">{totalPendingApprovals} aprovação{totalPendingApprovals > 1 ? 'ões' : ''} pendente{totalPendingApprovals > 1 ? 's' : ''}</span></>}
              {nearestDeadline && nearestDeadline.daysLeft >= 0 && nearestDeadline.daysLeft <= 14 && (
                <> · próx. prazo {nearestDeadline.daysLeft}d</>
              )}
              {nearestDeadline && nearestDeadline.daysLeft < 0 && (
                <> · <span className="text-[hsl(var(--status-risk))]">{Math.abs(nearestDeadline.daysLeft)}d em atraso</span></>
              )}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-[11px] text-muted-foreground font-mono-data">
              <span className="text-foreground font-semibold tabular-nums">{avgProgress}%</span> progresso médio
            </div>
            {totalPendingApprovals > 0 && (
              <Link
                to={approvalsHref}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-[6px] bg-foreground text-background hover:opacity-90 transition-opacity"
              >
                Revisar aprovações <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </motion.header>

        {/* ZONA 2 - Quick Access Strip */}
        <motion.div {...zone2Motion} className="w-full">
          <DashboardQuickAccess
            activeProjects={activeProjects}
            totalPendingApprovals={totalPendingApprovals}
          />
        </motion.div>

        {/* ZONA 3 - Obra em Destaque */}
        {spotlightProject && (
          <motion.div {...zone3Motion} className="w-full">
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
        {/* ZONA 5 - Mini-Gantt (cronograma real) */}
        <motion.div {...zone5Motion} className="w-full">
          <div className="bg-card border border-border overflow-hidden rounded-[6px]">
            <div className="flex items-center justify-between px-5 pt-4 pb-3">
              <div className="flex items-center gap-2">
                <GanttChart className="h-3.5 w-3.5 text-muted-foreground" />
                <h3 className="text-[13px] font-semibold text-foreground">Timeline das obras</h3>
              </div>
              <Link
                to="/client/timeline"
                className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
              >
                Cronograma <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <Separator />
            <div className="px-5 py-5">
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
