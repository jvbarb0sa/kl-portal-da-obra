import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { addDays, differenceInCalendarDays, differenceInHours, isAfter } from 'date-fns';
import { ArrowRight, CalendarDays, CheckSquare, FileText, Inbox, MessageSquare, PhoneCall } from 'lucide-react';
import { useProjectStore, getStoreProjects, getProjectStages, getProjectUpdates, getStoreCalls, getStoreStages, getStoreDocuments } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { StatusBadge } from '@/components/StatusBadge';
import { DashboardSkeleton } from '@/components/client-dashboard/DashboardSkeleton';
import { MiniGantt } from '@/components/dashboard/MiniGantt';
import { relativeTime } from '@/lib/relativeTime';
import { cn } from '@/lib/utils';
import type { Project, Update } from '@/types';

const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.12, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.12, ease: 'easeOut' } },
};

function PanelHeader({ title, count, action }: { title: string; count?: number; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-4">
      <div className="flex items-center gap-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{title}</h2>
        {typeof count === 'number' && (
          <span className="rounded-[6px] border border-border bg-secondary px-2 py-0.5 font-mono-data text-[11px] font-semibold text-foreground">
            {count}
          </span>
        )}
      </div>
      {action}
    </div>
  );
}

function getCurrentStage(project: Project) {
  const stages = getProjectStages(project.id).sort((a, b) => a.order - b.order);
  return stages.find(stage => stage.id === project.currentStageId)
    || stages.find(stage => stage.status === 'in_progress')
    || stages[0];
}

function getNextAction(project: Project) {
  const stages = getProjectStages(project.id).sort((a, b) => a.order - b.order);
  const blockedStage = stages.find(stage => stage.status === 'blocked');
  if (blockedStage) return `Destravar ${blockedStage.name}`;

  const currentStage = getCurrentStage(project);
  if (currentStage?.status === 'pending') return `Iniciar ${currentStage.name}`;
  if (currentStage) return `Acompanhar ${currentStage.name}`;
  return 'Acompanhar execução';
}

function getProgressFillClass(status: Project['status']) {
  if (status === 'risk') return 'bg-status-error';
  if (status === 'cooling') return 'bg-status-warning';
  return 'bg-primary';
}

function ProjectPanel({ project }: { project: Project }) {
  const progress = getProjectProgressWithChecklist(project.id);
  const currentStage = getCurrentStage(project);
  const daysLeft = differenceInCalendarDays(new Date(project.deadline), new Date());
  const lastUpdate = getProjectUpdates(project.id)
    .filter(update => update.isClientVisible)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  return (
    <article className="panel p-5">
      <div className="flex items-start justify-between gap-4">
        <h2 className="min-w-0 truncate text-[18px] font-semibold tracking-[-0.2px] text-foreground">{project.name}</h2>
        <StatusBadge status={project.status} className="shrink-0" />
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted/70">
          <div className={cn('h-full rounded-full', getProgressFillClass(project.status))} style={{ width: `${progress}%` }} />
        </div>
        <span className="w-11 text-right font-mono-data text-[14px] font-semibold text-foreground">{progress}%</span>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[12px]">
        <InfoItem label="Etapa atual" value={currentStage?.name || 'Sem etapa'} />
        <InfoItem label="Próxima ação" value={getNextAction(project)} />
        <InfoItem label="Prazo" value={`${Math.abs(daysLeft)}d${daysLeft < 0 ? ' atraso' : ''}`} />
        <InfoItem label="Atualizado" value={lastUpdate ? relativeTime(lastUpdate.createdAt) : 'sem registro'} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild variant="secondary" size="sm">
          <Link to={`/client/projects/${project.id}`}>Ver obra</Link>
        </Button>
        <Button asChild variant="secondary" size="sm">
          <Link to="/client/timeline">Cronograma</Link>
        </Button>
      </div>
    </article>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="text-muted-foreground">{label}:</span>
      <span className="text-foreground">{value}</span>
    </span>
  );
}

interface ActionItem {
  id: string;
  title: string;
  context: string;
  due: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  blocking?: boolean;
}

function NextActionsPanel({ items }: { items: ActionItem[] }) {
  return (
    <section className="panel overflow-hidden">
      <PanelHeader title="Próximas ações" count={items.length} />
      <Separator />
      <div className="p-3">
        {items.length === 0 ? (
          <div className="flex min-h-[166px] flex-col items-center justify-center gap-3 text-center">
            <Inbox className="h-8 w-8 text-muted-foreground/50" />
            <p className="text-[13px] font-medium text-muted-foreground">Nenhuma ação pendente</p>
          </div>
        ) : (
          <div className="space-y-1">
            {items.map(item => {
              const Icon = item.icon;
              return (
                <Link key={item.id} to={item.href} className="flex items-center gap-3 rounded-[6px] px-2 py-2.5 transition-colors hover:bg-muted/40">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-secondary text-muted-foreground">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
                      {item.blocking && <span className="h-1.5 w-1.5 rounded-full bg-status-error animate-pulse" />}
                      <span className="truncate">{item.title}</span>
                    </span>
                    <span className="block truncate text-[12px] text-muted-foreground">{item.context}</span>
                  </span>
                  <span className="shrink-0 font-mono-data text-[11px] font-semibold text-muted-foreground">{item.due}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function RecentUpdatesPanel({ updates }: { updates: Array<Update & { projectName: string }> }) {
  return (
    <section className="panel overflow-hidden">
      <PanelHeader
        title="Atualizações recentes"
        action={
          <Link to="/client/timeline" className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
            Ver tudo <ArrowRight className="h-3 w-3" />
          </Link>
        }
      />
      <Separator />
      <div className="p-3">
        {updates.length === 0 ? (
          <div className="flex min-h-[166px] items-center justify-center text-center">
            <p className="text-[13px] font-medium text-muted-foreground">Nenhuma atualização nos últimos 7 dias.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {updates.map(update => (
              <Link key={update.id} to={`/client/projects/${update.projectId}`} className="flex items-center gap-3 rounded-[6px] px-2 py-2.5 transition-colors hover:bg-muted/40">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-muted-foreground">
                  {update.title.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-foreground">{update.title}</span>
                  <span className="block truncate text-[12px] text-muted-foreground">{update.projectName}</span>
                </span>
                <span className="shrink-0 font-mono-data text-[11px] font-semibold text-muted-foreground">{relativeTime(update.createdAt)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const ClientDashboard = () => {
  useProjectStore();
  useChecklistStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(timer);
  }, []);

  const projects = getStoreProjects();
  const activeProjects = projects.filter(project => !['completed', 'lost'].includes(project.status));
  const allStages = getStoreStages();
  const totalPendingApprovals = usePendingApprovalsCount();
  const now = new Date();

  const recentUpdates = useMemo(() => {
    const sevenDaysAgo = addDays(now, -7);
    return projects
      .flatMap(project => getProjectUpdates(project.id)
        .filter(update => update.isClientVisible && isAfter(new Date(update.createdAt), sevenDaysAgo))
        .map(update => ({ ...update, projectName: project.name })))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [projects, now]);

  const actionItems = useMemo<ActionItem[]>(() => {
    const calls = getStoreCalls()
      .filter(call => call.status === 'scheduled' && isAfter(new Date(call.date), now))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 2)
      .map(call => {
        const project = projects.find(p => p.id === call.projectId);
        return {
          id: `call-${call.id}`,
          title: call.title,
          context: project?.name || 'Chamada agendada',
          due: relativeTime(call.date),
          icon: PhoneCall,
          href: '/client/calls',
        };
      });

    const docs = getStoreDocuments()
      .slice(0, 2)
      .map(document => {
        const project = projects.find(p => p.id === document.projectId);
        return {
          id: `doc-${document.id}`,
          title: document.name,
          context: project?.name || 'Documento disponível',
          due: relativeTime(document.uploadedAt),
          icon: FileText,
          href: `/client/projects/${document.projectId}`,
        };
      });

    const approvalItems = totalPendingApprovals > 0
      ? [{
          id: 'approvals-pending',
          title: `${totalPendingApprovals} ${totalPendingApprovals === 1 ? 'aprovação pendente' : 'aprovações pendentes'}`,
          context: activeProjects.length === 1 ? activeProjects[0].name : 'Revisar liberações de obra',
          due: 'pendente',
          icon: CheckSquare,
          href: activeProjects.length === 1 ? `/client/projects/${activeProjects[0].id}?tab=approvals` : '/client/projects',
          blocking: activeProjects.some(project => differenceInHours(now, new Date(project.startDate)) > 24),
        }]
      : [];

    return [...approvalItems, ...calls, ...docs].slice(0, 5);
  }, [activeProjects, projects, totalPendingApprovals, now]);

  if (!ready) {
    return (
      <div className="min-h-full w-full bg-background">
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <motion.main {...pageTransition} className="min-h-full w-full bg-background">
      <div className="flex w-full flex-col gap-3 p-5 md:p-8">
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-[22px] font-semibold tracking-[-0.4px] text-foreground">Painel</h1>
          <Button asChild variant="secondary" size="sm">
            <Link to="/client/timeline">
              <CalendarDays className="h-4 w-4" />
              Cronograma
            </Link>
          </Button>
        </header>

        {activeProjects.length > 0 && (
          <section className={cn('grid grid-cols-1 gap-3', activeProjects.length > 1 && 'lg:grid-cols-2')}>
            {activeProjects.map(project => <ProjectPanel key={project.id} project={project} />)}
          </section>
        )}

        <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <NextActionsPanel items={actionItems} />
          <RecentUpdatesPanel updates={recentUpdates} />
        </section>

        <section className="panel overflow-hidden">
          <PanelHeader
            title="Cronograma"
            action={
              <Link to="/client/timeline" className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
                Ver tudo <ArrowRight className="h-3 w-3" />
              </Link>
            }
          />
          <Separator />
          <div className="p-5">
            <MiniGantt
              basePath="/client/projects"
              items={activeProjects.map(project => ({
                id: project.id,
                name: project.name,
                startDate: project.startDate,
                deadline: project.deadline,
                progress: getProjectProgressWithChecklist(project.id),
                status: project.status,
              }))}
            />
          </div>
        </section>
      </div>
    </motion.main>
  );
};

export default ClientDashboard;
