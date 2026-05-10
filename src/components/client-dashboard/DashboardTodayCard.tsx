import { Link } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowRight, Activity, ChevronRight, AlertCircle, CalendarClock, Clock3 } from 'lucide-react';
import { getProjectStages, getProjectUpdates } from '@/stores/projectStore';
import { useApprovals } from '@/hooks/useApprovals';
import type { Project, ProjectStatus } from '@/types';

const statusMap: Record<ProjectStatus, { label: string; tone: string; dot: string }> = {
  active:    { label: 'Em andamento', tone: 'text-foreground',                  dot: 'bg-primary' },
  cooling:   { label: 'Esfriando',    tone: 'text-[hsl(var(--status-warning))]', dot: 'bg-[hsl(var(--status-warning))]' },
  risk:      { label: 'Atenção necessária', tone: 'text-[hsl(var(--status-risk))]', dot: 'bg-[hsl(var(--status-risk))]' },
  completed: { label: 'Concluída',    tone: 'text-muted-foreground',             dot: 'bg-muted-foreground' },
  lost:      { label: 'Encerrada',    tone: 'text-muted-foreground',             dot: 'bg-muted-foreground' },
  paused:    { label: 'Pausada',      tone: 'text-muted-foreground',             dot: 'bg-muted-foreground' },
};

interface Props { project: Project }

export function DashboardTodayCard({ project }: Props) {
  const stages = getProjectStages(project.id);
  const updates = getProjectUpdates(project.id).filter(u => u.isClientVisible);
  const lastUpdate = updates.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  const currentStage = stages.find(s => s.status === 'in_progress');
  const nextStage = stages.find(s => s.status === 'pending');
  const referenceStage = nextStage ?? currentStage;

  const { data: approvals } = useApprovals(project.id);
  const pendingApprovals = (approvals ?? []).filter(a => a.status === 'pending');

  const status = statusMap[project.status] ?? statusMap.active;

  const rows: { icon: any; label: string; value: React.ReactNode; href?: string; emphasis?: boolean }[] = [
    {
      icon: Activity,
      label: 'Última atualização',
      value: lastUpdate ? (
        <span className="flex items-baseline gap-2 min-w-0">
          <span className="truncate text-foreground">{lastUpdate.title}</span>
          <span className="shrink-0 font-mono-data text-[10px] text-muted-foreground/70">
            {formatDistanceToNow(new Date(lastUpdate.createdAt), { locale: ptBR, addSuffix: true })}
          </span>
        </span>
      ) : <span className="text-muted-foreground">Sem atualizações recentes</span>,
      href: `/client/projects/${project.id}?tab=timeline`,
    },
    {
      icon: ChevronRight,
      label: 'Próximo passo',
      value: nextStage
        ? <span className="text-foreground">{nextStage.name}</span>
        : currentStage
          ? <span className="text-foreground">{currentStage.name} <span className="text-muted-foreground">· em andamento</span></span>
          : <span className="text-muted-foreground">Sem etapa pendente</span>,
      href: `/client/projects/${project.id}`,
    },
    {
      icon: AlertCircle,
      label: 'Depende de você',
      value: pendingApprovals.length > 0
        ? <span className="font-medium text-[hsl(var(--status-warning))]">
            {pendingApprovals.length} aprovaç{pendingApprovals.length > 1 ? 'ões' : 'ão'} pendente{pendingApprovals.length > 1 ? 's' : ''}
          </span>
        : <span className="text-muted-foreground">Nada pendente agora</span>,
      href: pendingApprovals.length > 0 ? `/client/projects/${project.id}?tab=approvals` : undefined,
      emphasis: pendingApprovals.length > 0,
    },
    {
      icon: CalendarClock,
      label: 'Previsão da próxima etapa',
      value: referenceStage
        ? <span className="font-mono-data tabular-nums text-foreground">
            {format(new Date(nextStage ? referenceStage.startDate : referenceStage.endDate), "dd MMM yyyy", { locale: ptBR })}
          </span>
        : <span className="text-muted-foreground">—</span>,
    },
  ];

  return (
    <section className="space-y-2 w-full">
      <div className="flex items-center justify-between w-full">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.07em] text-muted-foreground/60">
          Hoje na sua obra
        </h2>
        <span className="font-mono-data text-[10px] text-muted-foreground/60 truncate max-w-[60%]">
          {project.name}
        </span>
      </div>

      <div className="overflow-hidden rounded-[6px] border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} aria-hidden />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Status</span>
            <span className={`text-[12px] font-semibold ${status.tone}`}>{status.label}</span>
          </div>
          <Link
            to={`/client/projects/${project.id}`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            Abrir obra <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <ul className="divide-y divide-border/60">
          {rows.map(({ icon: Icon, label, value, href, emphasis }) => {
            const content = (
              <div className={`flex items-center gap-3 px-5 py-3 transition-colors ${href ? 'group hover:bg-accent/40 cursor-pointer' : ''}`}>
                <Icon className={`h-3.5 w-3.5 shrink-0 ${emphasis ? 'text-[hsl(var(--status-warning))]' : 'text-muted-foreground/70'}`} />
                <span className="w-[180px] shrink-0 text-[11px] uppercase tracking-wider text-muted-foreground/80">
                  {label}
                </span>
                <div className="flex-1 min-w-0 text-[12px]">{value}</div>
                {href && (
                  <ArrowRight className="h-3 w-3 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
                )}
              </div>
            );
            return (
              <li key={label}>
                {href ? <Link to={href}>{content}</Link> : content}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}