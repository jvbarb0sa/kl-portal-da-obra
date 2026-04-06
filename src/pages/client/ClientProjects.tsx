import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { differenceInCalendarDays } from 'date-fns';
import { useProjectStore, getProjectStages } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { Sparkline } from '@/components/dashboard/Sparkline';
import { ClientProjectCompactCard } from '@/components/clients/ClientProjectCompactCard';
import { ClientMiniGantt } from '@/components/clients/ClientMiniGantt';
import { useCountUp } from '@/hooks/useCountUp';
import { Briefcase, Search, TrendingUp, Clock, Shield, BarChart3, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

const statusTabs = [
  { key: 'all', label: 'Todas', icon: Briefcase },
  { key: 'active', label: 'Em andamento', icon: TrendingUp },
  { key: 'pending', label: 'Pendências', icon: AlertCircle },
  { key: 'risk', label: 'Atenção', icon: Shield },
  { key: 'completed', label: 'Concluídas', icon: null },
] as const;

const heroMotion = {
  initial: { opacity: 0, y: -10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

const contentMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, delay: 0.12, ease: 'easeOut' } },
};

/* ── Animated KPI Chip ── */
function KpiChip({
  icon: Icon,
  label,
  value,
  suffix,
  sparkData,
  sparkColor,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  suffix?: string;
  sparkData?: number[];
  sparkColor?: string;
  tone?: 'warning' | 'positive' | 'neutral';
}) {
  const animated = useCountUp(value);
  const toneText = tone === 'warning' ? 'text-status-warning' : tone === 'positive' ? 'text-status-success' : 'text-foreground';

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="h-8 w-8 rounded-md bg-secondary flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className={`text-[16px] font-semibold tabular-nums leading-none ${toneText}`}>
          {animated}{suffix || ''}
        </p>
        <p className="text-[10px] text-muted-foreground/60 mt-1 font-medium uppercase tracking-wider">{label}</p>
      </div>
      {sparkData && sparkData.length >= 2 && (
        <Sparkline
          data={sparkData}
          width={48}
          height={18}
          color={sparkColor || 'hsl(var(--foreground))'}
          className="ml-auto shrink-0"
        />
      )}
    </div>
  );
}

const ClientProjects = () => {
  const { projects } = useProjectStore();
  useChecklistStore();
  const [tab, setTab] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showGantt, setShowGantt] = useState(false);

  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const riskProjects = projects.filter(p => p.status === 'risk');
  const avgProgress = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((sum, p) => sum + getProjectProgressWithChecklist(p.id), 0) / activeProjects.length)
    : 0;

  const today = new Date();
  const nearestDeadline = activeProjects
    .map(p => differenceInCalendarDays(new Date(p.deadline), today))
    .sort((a, b) => a - b)[0];

  /* ── Pending projects (blocked stages or overdue) ── */
  const pendingProjects = useMemo(() => projects.filter(p => {
    const stages = getProjectStages(p.id);
    const hasBlocked = stages.some(s => s.status === 'blocked');
    const isOverdue = differenceInCalendarDays(new Date(p.deadline), today) < 0;
    return hasBlocked || isOverdue || p.status === 'risk';
  }), [projects]);

  const tabCounts: Record<string, number> = {
    all: projects.length,
    active: projects.filter(p => ['active', 'cooling', 'paused'].includes(p.status)).length,
    pending: pendingProjects.length,
    risk: riskProjects.length,
    completed: projects.filter(p => ['completed', 'lost'].includes(p.status)).length,
  };

  /* ── Smart sorting: risk first, then overdue, then by deadline ── */
  const filtered = useMemo(() => {
    const base = projects
      .filter(p => {
        if (tab === 'active') return ['active', 'cooling', 'paused'].includes(p.status);
        if (tab === 'risk') return p.status === 'risk';
        if (tab === 'pending') return pendingProjects.some(pp => pp.id === p.id);
        if (tab === 'completed') return ['completed', 'lost'].includes(p.status);
        return true;
      })
      .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.address?.toLowerCase().includes(search.toLowerCase()));

    return base.sort((a, b) => {
      const riskOrder = (p: typeof a) => p.status === 'risk' ? 0 : 1;
      const rDiff = riskOrder(a) - riskOrder(b);
      if (rDiff !== 0) return rDiff;

      const dA = differenceInCalendarDays(new Date(a.deadline), today);
      const dB = differenceInCalendarDays(new Date(b.deadline), today);
      const overdueOrder = (d: number) => d < 0 ? 0 : 1;
      const oDiff = overdueOrder(dA) - overdueOrder(dB);
      if (oDiff !== 0) return oDiff;

      return dA - dB;
    });
  }, [projects, tab, search, pendingProjects]);

  /* ── Gantt items ── */
  const ganttItems = useMemo(() => activeProjects.map(p => ({
    id: p.id,
    name: p.name,
    startDate: p.startDate,
    deadline: p.deadline,
    progress: getProjectProgressWithChecklist(p.id),
    status: p.status,
  })), [activeProjects]);

  /* Spark data */
  const sparkActive = (() => {
    const b = Math.max(1, activeProjects.length - 1);
    return [b, b, b + 1, b, activeProjects.length, activeProjects.length, activeProjects.length];
  })();

  const sparkProgress = (() => {
    const p = avgProgress;
    return [Math.max(0, p - 12), Math.max(0, p - 8), Math.max(0, p - 5), Math.max(0, p - 2), p, p, p];
  })();

  return (
    <div className="p-5 md:p-8 space-y-5">
      {/* ═══ HERO ═══ */}
      <motion.div {...heroMotion}>
        <div className="bg-card border border-border rounded-[6px] overflow-hidden">
          {/* Accent */}
          <div
            className="h-[2px]"
            style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary) / 0.3), transparent)' }}
          />

          {/* Title row */}
          <div className="flex items-center justify-between" style={{ padding: '24px 28px 18px' }}>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <h1 className="text-[20px] font-semibold text-foreground tracking-tight leading-none">
                  Minhas Obras
                </h1>
                <p className="text-[12px] text-muted-foreground mt-1">
                  {projects.length} {projects.length === 1 ? 'obra vinculada' : 'obras vinculadas'} à sua conta
                </p>
              </div>
            </div>
            {/* Gantt toggle */}
            {activeProjects.length > 0 && (
              <button
                onClick={() => setShowGantt(v => !v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[11px] font-medium transition-colors ${
                  showGantt
                    ? 'bg-primary/10 text-primary'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Cronograma
              </button>
            )}
          </div>

          <Separator />

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-border">
            <KpiChip
              icon={Briefcase}
              label="Ativas"
              value={activeProjects.length}
              sparkData={sparkActive}
              sparkColor="hsl(var(--foreground))"
            />
            <KpiChip
              icon={TrendingUp}
              label="Progresso"
              value={avgProgress}
              suffix="%"
              sparkData={sparkProgress}
              sparkColor="hsl(var(--primary))"
              tone={avgProgress >= 50 ? 'positive' : 'neutral'}
            />
            <KpiChip
              icon={Clock}
              label="Prazo mais próx."
              value={nearestDeadline !== undefined ? Math.abs(nearestDeadline) : 0}
              suffix={nearestDeadline !== undefined
                ? nearestDeadline < 0 ? 'd atraso' : 'd'
                : ''
              }
              tone={nearestDeadline !== undefined && nearestDeadline < 0 ? 'warning' : 'neutral'}
            />
            <KpiChip
              icon={Shield}
              label="Em risco"
              value={riskProjects.length}
              tone={riskProjects.length > 0 ? 'warning' : 'positive'}
            />
          </div>

          {/* Mini Gantt (collapsible) */}
          {showGantt && ganttItems.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="border-t border-border overflow-hidden"
            >
              <div style={{ padding: '16px 28px 20px' }}>
                <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider font-medium mb-2">
                  Visão temporal
                </p>
                <ClientMiniGantt items={ganttItems} />
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ═══ FILTERS ═══ */}
      <motion.div {...contentMotion} className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex gap-1 p-1 bg-muted/60 rounded-[6px] w-max overflow-x-auto">
          {statusTabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-1.5 text-[12px] rounded-[6px] font-medium transition-colors whitespace-nowrap ${
                tab === t.key
                  ? 'bg-card text-foreground shadow-sm'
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
        <div className="relative sm:ml-auto w-full sm:w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar obra..."
            className="pl-9 h-8 text-[12px]"
          />
        </div>
      </motion.div>

      {/* ═══ PROJECTS GRID ═══ */}
      <div>
        {filtered.length > 0 ? (
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))' }}>
            {filtered.map((project, i) => (
              <ClientProjectCompactCard key={project.id} project={project} index={i} />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-[6px] flex flex-col items-center justify-center py-20 text-center"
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
            className="bg-card border border-border rounded-[6px] flex flex-col items-center justify-center py-16 text-center"
          >
            <p className="text-[13px] text-muted-foreground/60">Nenhuma obra encontrada para este filtro.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ClientProjects;
