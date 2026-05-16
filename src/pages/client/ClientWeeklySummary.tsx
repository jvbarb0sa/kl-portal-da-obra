import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { differenceInDays, endOfWeek, format, isWithinInterval, startOfWeek, subWeeks } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  CheckCircle2,
  ShieldCheck,
  Activity,
  ChevronLeft,
  ChevronRight,
  Flag,
  Sparkles,
  FileText,
  Inbox,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useProjectStore,
  getStoreProjects,
  getStoreStages,
  getStoreDocuments,
  getProjectStages,
  getProjectUpdates,
} from '@/stores/projectStore';
import { supabase } from '@/integrations/supabase/client';
import type { Project, Stage } from '@/types';

type Approval = { id: string; title: string; project_id: string; created_at: string };

type EventKind = 'stage_done' | 'doc' | 'update' | 'in_progress' | 'approval' | 'next';

interface ProjectEvent {
  kind: EventKind;
  id: string;
  title: string;
  href: string;
  date?: Date;
  meta?: string;
}

interface ProjectBucket {
  project: Project;
  advanced: ProjectEvent[];
  inProgress: ProjectEvent[];
  approvals: ProjectEvent[];
  next?: ProjectEvent;
  totalProgress: number;
}

function useWeekRange(offset: number) {
  return useMemo(() => {
    const ref = subWeeks(new Date(), offset);
    const start = startOfWeek(ref, { weekStartsOn: 1 });
    const end = endOfWeek(ref, { weekStartsOn: 1 });
    return { start, end };
  }, [offset]);
}

function relativeLabel(date: Date) {
  const days = differenceInDays(new Date(), date);
  if (days <= 0) return 'hoje';
  if (days === 1) return 'ontem';
  if (days < 7) return `há ${days} d`;
  return format(date, "dd MMM", { locale: ptBR });
}

const kindMeta: Record<EventKind, { icon: typeof CheckCircle2; label: string; tone: string }> = {
  stage_done: { icon: CheckCircle2, label: 'Etapa concluída', tone: 'text-emerald-600 dark:text-emerald-400' },
  doc: { icon: FileText, label: 'Documento liberado', tone: 'text-sky-600 dark:text-sky-400' },
  update: { icon: Sparkles, label: 'Atualização', tone: 'text-violet-600 dark:text-violet-400' },
  in_progress: { icon: Activity, label: 'Em execução', tone: 'text-foreground' },
  approval: { icon: ShieldCheck, label: 'Depende de você', tone: 'text-amber-600 dark:text-amber-400' },
  next: { icon: Flag, label: 'Próximo passo', tone: 'text-muted-foreground' },
};

const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

function buildBuckets(
  activeProjects: Project[],
  stages: Stage[],
  range: { start: Date; end: Date },
  approvals: Approval[],
  projectsById: Map<string, Project>,
  documents: ReturnType<typeof getStoreDocuments>,
): ProjectBucket[] {
  const inRange = (d: string | Date) => isWithinInterval(typeof d === 'string' ? new Date(d) : d, range);

  return activeProjects
    .map(project => {
      const pStages = getProjectStages(project.id);
      const advanced: ProjectEvent[] = [];

      pStages
        .filter(s => s.status === 'completed' && s.endDate && inRange(s.endDate))
        .forEach(s =>
          advanced.push({
            kind: 'stage_done',
            id: `s-${s.id}`,
            title: s.name,
            href: `/client/projects/${project.id}`,
            date: new Date(s.endDate),
          }),
        );

      documents
        .filter(d => d.projectId === project.id && inRange(d.uploadedAt))
        .forEach(d =>
          advanced.push({
            kind: 'doc',
            id: `d-${d.id}`,
            title: d.name,
            href: '/client/documents',
            date: new Date(d.uploadedAt),
          }),
        );

      getProjectUpdates(project.id)
        .filter(u => u.isClientVisible && inRange(u.createdAt))
        .forEach(u =>
          advanced.push({
            kind: 'update',
            id: `u-${u.id}`,
            title: u.title,
            href: `/client/projects/${project.id}`,
            date: new Date(u.createdAt),
          }),
        );

      const inProgress: ProjectEvent[] = pStages
        .filter(s => s.status === 'in_progress')
        .map(s => ({
          kind: 'in_progress' as const,
          id: `ip-${s.id}`,
          title: s.name,
          href: `/client/projects/${project.id}`,
          meta: `${s.progress}%`,
        }));

      const projectApprovals: ProjectEvent[] = approvals
        .filter(a => a.project_id === project.id)
        .map(a => ({
          kind: 'approval' as const,
          id: `a-${a.id}`,
          title: a.title,
          href: `/client/projects/${project.id}?tab=approvals`,
          date: new Date(a.created_at),
        }));

      const sorted = [...pStages].sort((x, y) => x.order - y.order);
      const nextStage = sorted.find(s => s.status === 'pending');
      const next: ProjectEvent | undefined = nextStage
        ? {
            kind: 'next',
            id: `n-${nextStage.id}`,
            title: nextStage.name,
            href: `/client/projects/${project.id}`,
            meta: nextStage.startDate ? format(new Date(nextStage.startDate), "dd MMM", { locale: ptBR }) : undefined,
          }
        : undefined;

      const totalProgress = pStages.length
        ? Math.round(pStages.reduce((acc, s) => acc + s.progress, 0) / pStages.length)
        : 0;

      // Sort advanced by date desc
      advanced.sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));

      return { project, advanced, inProgress, approvals: projectApprovals, next, totalProgress };
    })
    .filter(b => b.advanced.length + b.inProgress.length + b.approvals.length + (b.next ? 1 : 0) > 0);
}

function EventLine({ ev, showProject = false }: { ev: ProjectEvent; showProject?: boolean }) {
  const meta = kindMeta[ev.kind];
  const Icon = meta.icon;
  return (
    <Link
      to={ev.href}
      className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-accent/40"
    >
      <Icon className={cn('h-3.5 w-3.5 shrink-0', meta.tone)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-foreground">
          <span className="text-muted-foreground text-[11px] uppercase tracking-[0.04em] mr-2">{meta.label}</span>
          {ev.title}
        </p>
      </div>
      {ev.meta && <span className="text-[11px] tabular-nums text-muted-foreground shrink-0">{ev.meta}</span>}
      {ev.date && (
        <span className="text-[11px] tabular-nums text-muted-foreground/60 shrink-0">{relativeLabel(ev.date)}</span>
      )}
      <ArrowRight className="h-3 w-3 text-muted-foreground/40 shrink-0 transition-colors group-hover:text-foreground" />
    </Link>
  );
}

function ProjectGroup({ bucket }: { bucket: ProjectBucket }) {
  const { project, advanced, inProgress, approvals, next, totalProgress } = bucket;
  const hasApprovals = approvals.length > 0;
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className={cn(
        'overflow-hidden rounded-[6px] border bg-card',
        hasApprovals ? 'border-amber-400/60 dark:border-amber-500/40 border-l-[3px] border-l-amber-500' : 'border-border',
      )}
    >
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border/70 bg-muted/30">
        <Link to={`/client/projects/${project.id}`} className="min-w-0 flex-1 group">
          <p className="truncate text-[14px] font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
            {project.name}
          </p>
          {project.city && (
            <p className="truncate text-[11px] text-muted-foreground">{project.city}{project.state ? ` · ${project.state}` : ''}</p>
          )}
        </Link>
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <div className="h-1 w-20 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-foreground/80 transition-all"
                style={{ width: `${totalProgress}%` }}
              />
            </div>
            <span className="text-[11px] tabular-nums font-medium text-muted-foreground w-8 text-right">{totalProgress}%</span>
          </div>
          <Link
            to={`/client/projects/${project.id}`}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Ver obra <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </header>

      <ul className="divide-y divide-border/60">
        {approvals.map(ev => <li key={ev.id}><EventLine ev={ev} /></li>)}
        {advanced.map(ev => <li key={ev.id}><EventLine ev={ev} /></li>)}
        {inProgress.map(ev => <li key={ev.id}><EventLine ev={ev} /></li>)}
        {next && <li key={next.id}><EventLine ev={next} /></li>}
      </ul>
    </motion.section>
  );
}

export default function ClientWeeklySummary() {
  useProjectStore();
  const [offset, setOffset] = useState(0);
  const current = useWeekRange(offset);
  const previous = useWeekRange(offset + 1);

  const projects = getStoreProjects();
  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const projectsById = new Map(projects.map(p => [p.id, p]));
  const allStages = getStoreStages();
  const allDocuments = getStoreDocuments();

  const { data: approvals = [] } = useQuery<Approval[]>({
    queryKey: ['weekly-summary-approvals'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('approvals')
        .select('id, title, project_id, created_at')
        .eq('status', 'pending');
      if (error) throw error;
      return (data ?? []) as Approval[];
    },
    staleTime: 30_000,
  });

  const buckets = useMemo(
    () => buildBuckets(activeProjects, allStages, current, approvals, projectsById, allDocuments),
    [activeProjects, allStages, current, approvals, projectsById, allDocuments],
  );

  // Totals current week
  const totals = useMemo(() => {
    const advanced = buckets.reduce((acc, b) => acc + b.advanced.length, 0);
    const inProgress = buckets.reduce((acc, b) => acc + b.inProgress.length, 0);
    const pending = buckets.reduce((acc, b) => acc + b.approvals.length, 0);
    return { advanced, inProgress, pending };
  }, [buckets]);

  // Previous week delta (count of advanced events)
  const previousAdvanced = useMemo(() => {
    let count = 0;
    activeProjects.forEach(p => {
      const pStages = getProjectStages(p.id);
      count += pStages.filter(s => s.status === 'completed' && s.endDate && isWithinInterval(new Date(s.endDate), previous)).length;
      count += allDocuments.filter(d => d.projectId === p.id && isWithinInterval(new Date(d.uploadedAt), previous)).length;
      count += getProjectUpdates(p.id).filter(u => u.isClientVisible && isWithinInterval(new Date(u.createdAt), previous)).length;
    });
    return count;
  }, [activeProjects, allDocuments, previous]);

  const delta = totals.advanced - previousAdvanced;
  const DeltaIcon = delta > 0 ? ArrowUpRight : delta < 0 ? ArrowDownRight : Minus;
  const deltaTone = delta > 0 ? 'text-emerald-600 dark:text-emerald-400' : delta < 0 ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground';

  const periodLabel = offset === 0 ? 'Esta semana' : offset === 1 ? 'Semana passada' : `${offset} semanas atrás`;

  // Narrative
  const narrative = useMemo(() => {
    const parts: string[] = [];
    if (totals.pending > 0) parts.push(`${totals.pending} ${totals.pending === 1 ? 'aprovação aguarda' : 'aprovações aguardam'} você`);
    if (totals.advanced > 0) parts.push(`${totals.advanced} ${totals.advanced === 1 ? 'entrega' : 'entregas'} no período`);
    if (totals.inProgress > 0) parts.push(`${totals.inProgress} ${totals.inProgress === 1 ? 'etapa em execução' : 'etapas em execução'}`);
    if (parts.length === 0) return 'Sem movimentação registrada neste período. A obra segue conforme planejado.';
    return parts.join(' · ');
  }, [totals]);

  // Highlight: most recent stage_done
  const highlight = useMemo(() => {
    const all = buckets.flatMap(b => b.advanced.filter(e => e.kind === 'stage_done').map(e => ({ ev: e, project: b.project })));
    all.sort((a, b) => (b.ev.date?.getTime() ?? 0) - (a.ev.date?.getTime() ?? 0));
    return all[0];
  }, [buckets]);

  return (
    <div className="p-5 md:p-8 space-y-5 max-w-[1280px] mx-auto">
      {/* Header */}
      <motion.div {...fadeUp} className="flex items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1 min-w-0">
          <button
            type="button"
            onClick={() => setOffset(0)}
            disabled={offset === 0}
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] font-medium text-muted-foreground/70 hover:text-foreground transition-colors disabled:cursor-default"
          >
            <span>{periodLabel}</span>
            {offset > 0 && <span className="text-primary normal-case tracking-normal">· voltar para semana atual</span>}
          </button>
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] leading-none text-foreground">Resumo semanal</h1>
          <p className="text-[12px] text-muted-foreground">
            {format(current.start, "dd MMM", { locale: ptBR })} – {format(current.end, "dd MMM yyyy", { locale: ptBR })}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setOffset(o => o + 1)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Semana anterior"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setOffset(o => Math.max(0, o - 1))}
            disabled={offset === 0}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Próxima semana"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>

      {/* Narrative + delta */}
      <motion.div {...fadeUp} className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] leading-relaxed text-foreground max-w-2xl">{narrative}</p>
        {offset === 0 && (totals.advanced > 0 || previousAdvanced > 0) && (
          <div className={cn('inline-flex items-center gap-1.5 text-[12px] tabular-nums px-2.5 py-1 rounded-[6px] bg-muted/60', deltaTone)}>
            <DeltaIcon className="h-3.5 w-3.5" />
            <span className="font-medium">
              {delta > 0 ? `+${delta}` : delta}
            </span>
            <span className="text-muted-foreground">vs semana passada</span>
          </div>
        )}
      </motion.div>

      {/* Approval banner */}
      {totals.pending > 0 && (
        <motion.div
          {...fadeUp}
          className="flex items-center justify-between gap-3 rounded-[6px] border border-amber-400/60 dark:border-amber-500/40 border-l-[3px] border-l-amber-500 bg-amber-50/60 dark:bg-amber-500/5 px-4 py-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <p className="text-[13px] text-foreground">
              <span className="font-semibold">{totals.pending} {totals.pending === 1 ? 'aprovação pendente' : 'aprovações pendentes'}</span>
              <span className="text-muted-foreground"> · seu retorno destrava as próximas etapas</span>
            </p>
          </div>
          <Link
            to="/client/approvals"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-amber-700 dark:text-amber-300 hover:underline shrink-0"
          >
            Revisar agora <ArrowRight className="h-3 w-3" />
          </Link>
        </motion.div>
      )}

      {/* Highlight */}
      {highlight && offset === 0 && (
        <motion.div {...fadeUp} className="rounded-[6px] border border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.08em] text-muted-foreground/70 font-medium mb-1.5">
            <Sparkles className="h-3 w-3" />
            Destaque da semana
          </div>
          <Link to={highlight.ev.href} className="group flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-foreground group-hover:text-primary transition-colors">{highlight.ev.title}</p>
              <p className="text-[12px] text-muted-foreground truncate">
                {highlight.project.name} · concluído {highlight.ev.date ? relativeLabel(highlight.ev.date) : ''}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
          </Link>
        </motion.div>
      )}

      {/* Project-grouped activity */}
      {buckets.length === 0 ? (
        <div className="rounded-[6px] border border-border bg-card px-6 py-12 text-center">
          <Inbox className="h-6 w-6 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-[14px] font-medium text-foreground">Sem atividade neste período</p>
          <p className="text-[12px] text-muted-foreground mt-1">As obras seguem em execução. Volte na próxima semana ou veja o histórico.</p>
          <Link
            to="/client/projects"
            className="inline-flex items-center gap-1 mt-4 text-[12px] font-medium text-foreground hover:text-primary transition-colors"
          >
            Ver minhas obras <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {buckets.map(b => <ProjectGroup key={b.project.id} bucket={b} />)}
        </div>
      )}
    </div>
  );
}
