import { Link } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { useProjectStore, getStoreProjects, getProjectStages, getProjectUpdates, getStoreCalls, getStoreStages } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { usePresence } from '@/hooks/usePresence';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { useProjectPhotos } from '@/hooks/useProjectPhotos';
import { OperationalInsight } from '@/components/OperationalInsight';
import { StageProgress } from '@/components/StageProgress';
import { StatusBadge } from '@/components/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Bell, Calendar, Clock, ArrowRight, CheckCircle2, ShieldCheck, Users, Phone, Camera, Trophy } from 'lucide-react';
import { differenceInCalendarDays, isAfter, addDays, differenceInCalendarWeeks } from 'date-fns';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { relativeTime } from '@/lib/relativeTime';
import { cn } from '@/lib/utils';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

/* ── Deadline urgency border ── */
function deadlineBorderClass(daysLeft: number): string {
  if (daysLeft < 0) return 'border-l-4 border-l-destructive/60';
  if (daysLeft < 14) return 'border-l-4 border-l-status-warning/60';
  return '';
}

/* ── Contextual greeting subtitle ── */
function getContextualSubtitle(
  activeProjects: { name: string; id: string }[],
  allStages: ReturnType<typeof getStoreStages>,
  recentUpdatesCount: number,
  totalPendingApprovals: number,
): string {
  const now = new Date();
  const oneWeekAgo = addDays(now, -7);

  // Recently completed stages (last 7 days)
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

  // Check if everything is calm
  const isAllCalm = recentUpdates.length === 0 && upcomingCalls.length === 0 && deadlines.every(d => d.daysLeft > 30) && totalPendingApprovals === 0;

  const firstName = profile?.full_name?.split(' ')[0] || 'Usuário';
  const onlineCount = onlineUsers.size > 0 ? onlineUsers.size - 1 : 0;

  // Contextual subtitle
  const subtitle = getContextualSubtitle(activeProjects, allStages, recentUpdates.length, totalPendingApprovals);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">
          {getGreeting()}, {firstName} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </div>

      {/* Action-required: pending approvals banner */}
      {totalPendingApprovals > 0 && (
        <Link
          to={activeProjects.length === 1 ? `/client/projects/${activeProjects[0].id}?tab=approvals` : '/client/projects'}
          className="flex items-center gap-3 px-4 py-3 rounded-lg bg-status-warning/8 border border-status-warning/20 hover:bg-status-warning/12 transition-colors"
        >
          <div className="h-8 w-8 rounded-lg bg-status-warning/15 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4 w-4 text-status-warning" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-foreground">
              {totalPendingApprovals} {totalPendingApprovals === 1 ? 'aprovação aguardando' : 'aprovações aguardando'} sua decisão
            </p>
            <p className="text-[11px] text-muted-foreground">Toque para revisar e responder.</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
        </Link>
      )}

      {/* "All calm" positive state */}
      {isAllCalm && activeProjects.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-status-success/5 border border-status-success/15">
          <CheckCircle2 className="h-5 w-5 text-status-success shrink-0" />
          <div>
            <p className="text-[13px] font-medium text-foreground">Tudo em dia com suas obras</p>
            <p className="text-[11px] text-muted-foreground">Suas obras estão progredindo normalmente. Sem pendências ou prazos urgentes.</p>
          </div>
        </div>
      )}

      {/* Online team presence */}
      {onlineCount > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
          <div className="h-2 w-2 rounded-full bg-status-success animate-pulse" />
          <Users className="h-3.5 w-3.5 text-primary" />
          <p className="text-[12px] text-foreground">
            <span className="font-medium">{onlineCount}</span> {onlineCount === 1 ? 'profissional' : 'profissionais'} da equipe {onlineCount === 1 ? 'está' : 'estão'} online agora
          </p>
        </div>
      )}

      {/* Quick actions */}
      {activeProjects.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {totalPendingApprovals > 0 && (
            <Link
              to={activeProjects.length === 1 ? `/client/projects/${activeProjects[0].id}?tab=approvals` : '/client/projects'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-[12px] font-medium text-foreground hover:border-primary/30 hover:bg-primary/5 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-status-warning" />
              Aprovações ({totalPendingApprovals})
            </Link>
          )}
          <Link
            to={activeProjects.length === 1 ? `/client/projects/${activeProjects[0].id}?tab=gallery` : '/client/projects'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-[12px] font-medium text-foreground hover:border-primary/30 hover:bg-primary/5 transition-colors"
          >
            <Camera className="h-3.5 w-3.5 text-muted-foreground" />
            Galeria
          </Link>
          <Link
            to="/client/calls"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-[12px] font-medium text-foreground hover:border-primary/30 hover:bg-primary/5 transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
            Chamadas
          </Link>
          <Link
            to="/client/timeline"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-[12px] font-medium text-foreground hover:border-primary/30 hover:bg-primary/5 transition-colors"
          >
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            Cronograma
          </Link>
        </div>
      )}

      {/* Info cards row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Recent updates */}
        <Card className="col-span-1">
          <CardContent className="p-4 md:p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Bell className="h-4 w-4 text-primary" />
              </div>
              <h2 className="text-[13px] font-semibold text-foreground">O que mudou</h2>
            </div>
            {recentUpdates.length === 0 ? (
              <div className="flex items-center gap-2 py-2">
                <CheckCircle2 className="h-4 w-4 text-status-success" />
                <p className="text-xs text-muted-foreground">Nenhuma novidade — tudo conforme o planejado.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentUpdates.map(u => (
                  <div key={u.id} className="flex gap-3 items-start">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] text-foreground font-medium truncate">{u.title}</p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {u.projectName} · <span className="text-muted-foreground/70">{relativeTime(u.createdAt)}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming calls */}
        <Card className="col-span-1">
          <CardContent className="p-4 md:p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </div>
              <h2 className="text-[13px] font-semibold text-foreground">Próximos compromissos</h2>
            </div>
            {upcomingCalls.length === 0 ? (
              <div className="flex items-center gap-2 py-2">
                <CheckCircle2 className="h-4 w-4 text-status-success" />
                <p className="text-xs text-muted-foreground">Agenda livre — nenhum compromisso próximo.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingCalls.map(c => {
                  const callDaysLeft = differenceInCalendarDays(new Date(c.date), now);
                  return (
                    <div key={c.id} className="flex items-center justify-between gap-2">
                      <p className="text-[13px] text-foreground font-medium truncate">{c.title}</p>
                      <span className={cn(
                        'text-[11px] font-mono shrink-0',
                        callDaysLeft <= 1 ? 'text-status-warning font-medium' : 'text-muted-foreground'
                      )}>
                        {callDaysLeft === 0 ? 'Hoje' : callDaysLeft === 1 ? 'Amanhã' : relativeTime(c.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Deadlines / Last completion */}
        <Card className="col-span-1">
          <CardContent className="p-4 md:p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>
              <h2 className="text-[13px] font-semibold text-foreground">Prazos importantes</h2>
            </div>
            {deadlines.length === 0 ? (
              <div className="flex items-center gap-2 py-2">
                <CheckCircle2 className="h-4 w-4 text-status-success" />
                <p className="text-xs text-muted-foreground">Sem prazos ativos no momento.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {deadlines.map(d => (
                  <div key={d.id} className="flex items-center justify-between gap-2">
                    <p className="text-[13px] text-foreground font-medium truncate">{d.name}</p>
                    <span className={cn(
                      'text-[12px] font-mono font-medium shrink-0 tabular-nums',
                      d.daysLeft < 0 ? 'text-destructive' : d.daysLeft < 30 ? 'text-status-warning' : 'text-status-success'
                    )}>
                      {d.daysLeft < 0 ? `${Math.abs(d.daysLeft)}d atrasado` : `${d.daysLeft}d`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Last completed stage celebration */}
      {lastCompletedStage && lastCompletedProject && (
        <Link
          to={`/client/projects/${lastCompletedProject.id}`}
          className="flex items-center gap-3 px-4 py-3 rounded-lg bg-status-success/5 border border-status-success/15 hover:bg-status-success/8 transition-colors group"
        >
          <div className="h-9 w-9 rounded-lg bg-status-success/15 flex items-center justify-center shrink-0">
            <Trophy className="h-4.5 w-4.5 text-status-success" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-foreground group-hover:text-status-success transition-colors">
              Etapa concluída: {lastCompletedStage.name}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {lastCompletedProject.name} · {format(new Date(lastCompletedStage.endDate), "dd MMM", { locale: ptBR })}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
        </Link>
      )}

      {/* Active projects grid */}
      {activeProjects.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-foreground">Suas obras</h2>
            <Link to="/client/projects" className="text-xs text-primary hover:underline flex items-center gap-1">
              Ver todas <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeProjects.map(project => {
              const stages = getProjectStages(project.id);
              const progress = getProjectProgressWithChecklist(project.id);
              const currentStage = stages.find(s => s.id === project.currentStageId);
              const daysLeft = differenceInCalendarDays(new Date(project.deadline), now);

              return (
                <Link key={project.id} to={`/client/projects/${project.id}`} className="group">
                  <Card className={cn(
                    'transition-all group-hover:shadow-md group-hover:border-primary/20',
                    deadlineBorderClass(daysLeft)
                  )}>
                    <CardContent className="p-4 md:p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="min-w-0 flex-1 mr-3">
                          <h3 className="text-[14px] font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                            {project.name}
                          </h3>
                          {currentStage && (
                            <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                              Etapa atual: {currentStage.name}
                            </p>
                          )}
                        </div>
                        <StatusBadge status={project.status} />
                      </div>

                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] text-muted-foreground">Progresso</span>
                        <span className="text-[12px] font-mono font-semibold text-foreground tabular-nums">{progress}%</span>
                      </div>
                      <StageProgress stages={stages} currentStageId={project.currentStageId} compact className="mb-3" />

                      {/* Deadline + Insight row */}
                      <div className="flex items-center justify-between gap-2">
                        <OperationalInsight stages={stages} progress={progress} project={project} />
                        <span className={cn(
                          'text-[11px] font-mono tabular-nums shrink-0',
                          daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-muted-foreground/60'
                        )}>
                          {daysLeft < 0 ? `${Math.abs(daysLeft)}d atraso` : `${daysLeft}d`}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;
