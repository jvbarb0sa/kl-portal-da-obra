import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import { useProjectStore, getStoreProjects, getProjectStages, getProjectUpdates, getStoreCalls, getStoreStages, getStoreDocuments } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { usePresence } from '@/hooks/usePresence';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { DashboardProjectSpotlight } from '@/components/client-dashboard/DashboardProjectSpotlight';
import { DashboardTodayCard } from '@/components/client-dashboard/DashboardTodayCard';
import { DashboardPendingActions } from '@/components/client-dashboard/DashboardPendingActions';
import { DashboardNextAction } from '@/components/client-dashboard/DashboardNextAction';
import { DashboardActivityFeed } from '@/components/client-dashboard/DashboardActivityFeed';
import { DashboardQuickAccess } from '@/components/client-dashboard/DashboardQuickAccess';
import { DashboardSkeleton } from '@/components/client-dashboard/DashboardSkeleton';
import { MiniGantt } from '@/components/dashboard/MiniGantt';
import { Separator } from '@/components/ui/separator';
import { GanttChart, ArrowRight, LayoutGrid, FolderOpen, ShieldCheck } from 'lucide-react';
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

const emptyPanelLinks = [
  {
    title: 'Ver obras',
    subtitle: 'Acompanhe quando novos projetos forem vinculados.',
    href: '/client/projects',
    icon: LayoutGrid,
  },
  {
    title: 'Abrir documentos',
    subtitle: 'Todos os arquivos compartilhados aparecem aqui.',
    href: '/client/documents',
    icon: FolderOpen,
  },
  {
    title: 'Revisar aprovações',
    subtitle: 'Decisões pendentes e histórico de validações.',
    href: '/client/approvals',
    icon: ShieldCheck,
  },
] as const;

const ClientDashboard = () => {
  useProjectStore();
  useChecklistStore();
  const { profile, user } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const [ready, setReady] = useState(false);

  const projects = getStoreProjects();
  const documents = getStoreDocuments();
  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const allStages = getStoreStages();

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
    : '/client/approvals';

  if (!ready) {
    return (
      <div className="min-h-full w-full bg-background">
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-full w-full bg-background">
      <div className="flex w-full flex-col gap-5 p-5 md:p-7">
        <motion.header {...heroMotion} className="flex flex-wrap items-baseline justify-between gap-6">
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold tracking-tight text-foreground">
              Olá, {firstName}
            </h1>
            <p className="mt-1 font-mono-data text-[11px] text-muted-foreground">
              {format(now, "EEE, dd MMM", { locale: ptBR })} · {activeProjects.length} {activeProjects.length === 1 ? 'obra ativa' : 'obras ativas'}
              {totalPendingApprovals > 0 && <> · <span className="text-[hsl(var(--status-warning))]">{totalPendingApprovals} aprovação{totalPendingApprovals > 1 ? 'ões' : ''} pendente{totalPendingApprovals > 1 ? 's' : ''}</span></>}
              {nearestDeadline && nearestDeadline.daysLeft >= 0 && nearestDeadline.daysLeft <= 14 && (
                <> · próx. prazo {nearestDeadline.daysLeft}d</>
              )}
              {nearestDeadline && nearestDeadline.daysLeft < 0 && (
                <> · <span className="text-[hsl(var(--status-risk))]">{Math.abs(nearestDeadline.daysLeft)}d acima do prazo</span></>
              )}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="font-mono-data text-[11px] text-muted-foreground">
              <span className="tabular-nums font-semibold text-foreground">{avgProgress}%</span> progresso médio
            </div>
            {totalPendingApprovals > 0 && (
              <Link
                to={approvalsHref}
                className="inline-flex items-center gap-1.5 rounded-[6px] bg-foreground px-2.5 py-1 text-[11px] font-semibold text-background transition-opacity hover:opacity-90"
              >
                Revisar aprovações <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </motion.header>

        <motion.div {...zone2Motion} className="w-full">
          <DashboardQuickAccess
            activeProjects={activeProjects}
            totalPendingApprovals={totalPendingApprovals}
            totalDocuments={documents.length}
            totalCalls={allCalls.length}
          />
        </motion.div>

        {spotlightProject ? (
          <motion.div {...zone3Motion} className="w-full space-y-5">
            <DashboardNextAction />
            <DashboardTodayCard project={spotlightProject} />
            <DashboardPendingActions />
            <DashboardProjectSpotlight
              project={spotlightProject}
              otherProjects={otherProjects}
              now={now}
            />
          </motion.div>
        ) : (
          <motion.section {...zone3Motion} className="w-full space-y-2">
            <div className="flex w-full items-center justify-between">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.07em] text-muted-foreground/60">
                Sua operação
              </h2>
            </div>
            <div className="overflow-hidden rounded-[6px] border border-border bg-card">
              <div className="flex items-start justify-between gap-6 border-b border-border/60 px-5 py-4">
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
                    Nenhuma obra ativa no momento
                  </h3>
                  <p className="mt-1 max-w-[620px] text-[12px] leading-6 text-muted-foreground">
                    O portal continua centralizando documentos, aprovações e histórico de relacionamento. Assim que uma nova obra for vinculada, ela aparece aqui com o mesmo HUD refinado.
                  </p>
                </div>
                <div className="shrink-0 font-mono-data text-[11px] text-muted-foreground">
                  {documents.length} docs · {allCalls.length} chamadas
                </div>
              </div>
              <div className="grid gap-px bg-border md:grid-cols-3">
                {emptyPanelLinks.map(({ title, subtitle, href, icon: Icon }) => (
                  <Link
                    key={title}
                    to={href}
                    className="group bg-card px-5 py-4 transition-colors hover:bg-accent/40"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-[13px] font-semibold text-foreground">{title}</span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-2 max-w-[32ch] text-[11px] leading-5 text-muted-foreground">
                      {subtitle}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        <motion.div {...zone4Motion} className="w-full">
          <DashboardActivityFeed items={sortedActivity} />
        </motion.div>

        <motion.div {...zone5Motion} className="w-full">
          <div className="overflow-hidden rounded-[6px] border border-border bg-card">
            <div className="flex items-center justify-between px-5 pb-3 pt-4">
              <div className="flex items-center gap-2">
                <GanttChart className="h-3.5 w-3.5 text-muted-foreground" />
                <h3 className="text-[13px] font-semibold text-foreground">Timeline das obras</h3>
              </div>
              <Link
                to="/client/timeline"
                className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
              >
                Cronograma <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <Separator />
            <div className="px-5 py-5">
              {activeProjects.length > 0 ? (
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
              ) : (
                <div className="flex min-h-[96px] items-center justify-between gap-6 rounded-[6px] border border-dashed border-border bg-secondary/20 px-4 py-4">
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">Sem cronograma ativo para exibir</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Quando uma nova obra entrar em andamento, o cronograma consolidado volta a aparecer aqui.
                    </p>
                  </div>
                  <Link
                    to="/client/projects"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-border px-3 py-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-accent"
                  >
                    Abrir obras <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ClientDashboard;
