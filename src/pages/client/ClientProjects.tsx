import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { differenceInCalendarDays } from 'date-fns';
import { BarChart3, Briefcase, Search } from 'lucide-react';
import { getProjectProgressWithChecklist, useChecklistStore } from '@/stores/checklistStore';
import { getProjectStages, getProjectUpdates, useProjectStore } from '@/stores/projectStore';
import { ClientMiniGantt } from '@/components/clients/ClientMiniGantt';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import type { Project, Stage, Update } from '@/types';

const statusTabs = [
  { key: 'all', label: 'Todas' },
  { key: 'active', label: 'Em andamento' },
  { key: 'pending', label: 'Pendências' },
  { key: 'risk', label: 'Atenção' },
  { key: 'completed', label: 'Concluídas' },
] as const;

type SortMode = 'progress' | 'deadline' | 'updated';

type ProjectSummary = {
  project: Project;
  progress: number;
  currentStage?: Stage;
  nextAction: string;
  daysLeft: number;
  lastUpdate?: Update;
  updatedAtTime: number;
};

const contentMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

function getCurrentStage(project: Project) {
  const stages = getProjectStages(project.id);
  return stages.find(s => s.id === project.currentStageId)
    || stages.find(s => s.status === 'in_progress')
    || stages.find(s => s.status === 'pending')
    || stages[0];
}

function getLatestUpdate(projectId: string) {
  return [...getProjectUpdates(projectId)]
    .filter(update => update.isClientVisible)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
}

function formatDaysLeft(days: number) {
  if (days < 0) return `${Math.abs(days)}d atraso`;
  if (days === 0) return 'hoje';
  return `${days}d restantes`;
}

function formatRelativeDate(date?: string) {
  if (!date) return '—';
  const days = differenceInCalendarDays(new Date(), new Date(date));
  if (days <= 0) return 'hoje';
  return `há ${days}d`;
}

function getNextAction(project: Project, currentStage?: Stage, latestUpdate?: Update) {
  if (latestUpdate?.title) return latestUpdate.title;
  if (currentStage?.status === 'blocked') return 'Resolver impedimento da etapa';
  if (currentStage?.status === 'pending') return 'Iniciar etapa planejada';
  if (project.status === 'risk') return 'Revisar pontos de atenção';
  return currentStage ? 'Acompanhar evolução da etapa' : 'Acompanhar cronograma';
}

function buildSummary(project: Project): ProjectSummary {
  const currentStage = getCurrentStage(project);
  const lastUpdate = getLatestUpdate(project.id);
  return {
    project,
    progress: getProjectProgressWithChecklist(project.id),
    currentStage,
    nextAction: getNextAction(project, currentStage, lastUpdate),
    daysLeft: differenceInCalendarDays(new Date(project.deadline), new Date()),
    lastUpdate,
    updatedAtTime: lastUpdate ? new Date(lastUpdate.createdAt).getTime() : 0,
  };
}

function SortToggle({ sortMode, onSortChange }: { sortMode: SortMode; onSortChange: (mode: SortMode) => void }) {
  const options: Array<{ key: SortMode; label: string }> = [
    { key: 'progress', label: 'Progresso' },
    { key: 'deadline', label: 'Prazo' },
    { key: 'updated', label: 'Atualização' },
  ];

  return (
    <div className="flex gap-1 p-1 bg-muted/60 rounded-[6px] w-max overflow-x-auto">
      {options.map(option => (
        <button
          key={option.key}
          onClick={() => onSortChange(option.key)}
          className={`px-3.5 py-1.5 text-[12px] rounded-[6px] font-medium transition-colors whitespace-nowrap ${
            sortMode === option.key
              ? 'bg-card text-foreground'
              : 'text-muted-foreground/60 hover:text-foreground'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function ExpandedProjectCard({ summary, onShowGantt }: { summary: ProjectSummary; onShowGantt: () => void }) {
  const { project, progress, currentStage, nextAction, daysLeft, lastUpdate } = summary;

  return (
    <motion.article {...contentMotion} className="panel p-5 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-[18px] font-semibold text-foreground leading-tight">{project.name}</h2>
        <StatusBadge status={project.status} />
      </div>

      <div className="flex items-center gap-3">
        <Progress value={progress} className="h-2 bg-muted" />
        <span className="font-mono-data text-[12px] font-semibold text-foreground tabular-nums min-w-10 text-right">
          {progress}%
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetaBlock label="Etapa atual" value={currentStage?.name || 'Não definida'} />
        <MetaBlock label="Próxima ação" value={nextAction} />
        <MetaBlock label="Prazo" value={formatDaysLeft(daysLeft)} mono />
        <MetaBlock label="Última atualização" value={formatRelativeDate(lastUpdate?.createdAt)} mono />
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button asChild size="sm">
          <Link to={`/client/projects/${project.id}`}>Ver obra</Link>
        </Button>
        <Button asChild variant="secondary" size="sm">
          <Link to={`/client/projects/${project.id}?tab=documents`}>Documentos</Link>
        </Button>
        <Button variant="secondary" size="sm" onClick={onShowGantt}>
          Cronograma
        </Button>
      </div>
    </motion.article>
  );
}

function CompactProjectCard({ summary }: { summary: ProjectSummary }) {
  const navigate = useNavigate();
  const { project, progress, currentStage, daysLeft } = summary;

  return (
    <button
      type="button"
      onClick={() => navigate(`/client/projects/${project.id}`)}
      className="panel p-4 text-left space-y-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-foreground leading-tight">{project.name}</h2>
        <StatusBadge status={project.status} />
      </div>

      <div className="flex items-center gap-3">
        <Progress value={progress} className="h-1.5 bg-muted" />
        <span className="font-mono-data text-[11px] font-semibold text-foreground tabular-nums min-w-9 text-right">
          {progress}%
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <MetaBlock label="Etapa atual" value={currentStage?.name || 'Não definida'} />
        <MetaBlock label="Prazo" value={formatDaysLeft(daysLeft)} mono />
      </div>
    </button>
  );
}

function MetaBlock({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-[10px] text-muted-foreground/60 font-medium uppercase tracking-wider">{label}</p>
      <p className={`text-[13px] text-foreground leading-snug truncate ${mono ? 'font-mono-data tabular-nums' : 'font-medium'}`}>
        {value}
      </p>
    </div>
  );
}

const ClientProjects = () => {
  const { projects } = useProjectStore();
  useChecklistStore();
  const [tab, setTab] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showGantt, setShowGantt] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('progress');

  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const riskProjects = projects.filter(p => p.status === 'risk');

  const pendingProjects = useMemo(() => projects.filter(p => {
    const stages = getProjectStages(p.id);
    const hasBlocked = stages.some(s => s.status === 'blocked');
    const isOverdue = differenceInCalendarDays(new Date(p.deadline), new Date()) < 0;
    return hasBlocked || isOverdue || p.status === 'risk';
  }), [projects]);

  const tabCounts: Record<string, number> = {
    all: projects.length,
    active: projects.filter(p => ['active', 'cooling', 'paused'].includes(p.status)).length,
    pending: pendingProjects.length,
    risk: riskProjects.length,
    completed: projects.filter(p => ['completed', 'lost'].includes(p.status)).length,
  };

  const summaries = useMemo(() => {
    const base = projects
      .filter(p => {
        if (tab === 'active') return ['active', 'cooling', 'paused'].includes(p.status);
        if (tab === 'risk') return p.status === 'risk';
        if (tab === 'pending') return pendingProjects.some(pp => pp.id === p.id);
        if (tab === 'completed') return ['completed', 'lost'].includes(p.status);
        return true;
      })
      .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.address?.toLowerCase().includes(search.toLowerCase()))
      .map(buildSummary);

    return base.sort((a, b) => {
      if (sortMode === 'deadline') return a.daysLeft - b.daysLeft;
      if (sortMode === 'updated') return b.updatedAtTime - a.updatedAtTime;
      return b.progress - a.progress;
    });
  }, [projects, tab, search, pendingProjects, sortMode]);

  const ganttItems = useMemo(() => activeProjects.map(p => ({
    id: p.id,
    name: p.name,
    startDate: p.startDate,
    deadline: p.deadline,
    progress: getProjectProgressWithChecklist(p.id),
    status: p.status,
  })), [activeProjects]);

  return (
    <div className="p-5 md:p-8 space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[24px] font-semibold text-foreground tracking-tight">Minhas obras</h1>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowGantt(v => !v)}
          disabled={ganttItems.length === 0}
        >
          <BarChart3 className="h-4 w-4" />
          Cronograma
        </Button>
      </header>

      <motion.div {...contentMotion} className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-1 p-1 bg-muted/60 rounded-[6px] w-max max-w-full overflow-x-auto">
            {statusTabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-3.5 py-1.5 text-[12px] rounded-[6px] font-medium transition-colors whitespace-nowrap ${
                  tab === t.key
                    ? 'bg-card text-foreground'
                    : 'text-muted-foreground/60 hover:text-foreground'
                }`}
              >
                {t.label}
                <span className={`ml-1 tabular-nums text-[10px] ${
                  t.key === 'pending' && tabCounts[t.key] > 0 ? 'text-status-warning' : 'text-muted-foreground/40'
                }`}>
                  {tabCounts[t.key]}
                </span>
              </button>
            ))}
          </div>
          <SortToggle sortMode={sortMode} onSortChange={setSortMode} />
        </div>

        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar obra..."
            className="pl-9 h-9 text-[12px] w-full"
          />
        </div>
      </motion.div>

      {showGantt && ganttItems.length > 0 && (
        <motion.div {...contentMotion} className="panel p-4">
          <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider font-medium mb-3">
            Visão temporal
          </p>
          <ClientMiniGantt items={ganttItems} />
        </motion.div>
      )}

      {summaries.length > 0 ? (
        summaries.length === 1 ? (
          <ExpandedProjectCard summary={summaries[0]} onShowGantt={() => setShowGantt(true)} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {summaries.map(summary => (
              <CompactProjectCard key={summary.project.id} summary={summary} />
            ))}
          </div>
        )
      ) : projects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="panel flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="h-14 w-14 rounded-[6px] bg-secondary flex items-center justify-center mb-4">
            <Briefcase className="h-6 w-6 text-muted-foreground/30" />
          </div>
          <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhuma obra vinculada</h3>
          <p className="text-[13px] text-muted-foreground/60 max-w-[340px]">
            As obras vinculadas à sua conta aparecerão aqui quando forem atribuídas pela equipe.
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="panel flex flex-col items-center justify-center py-16 text-center"
        >
          <p className="text-[13px] text-muted-foreground/60">Nenhuma obra encontrada para este filtro.</p>
        </motion.div>
      )}
    </div>
  );
};

export default ClientProjects;
