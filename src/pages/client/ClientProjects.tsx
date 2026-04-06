import { useState } from 'react';
import { motion } from 'framer-motion';
import { differenceInCalendarDays } from 'date-fns';
import { useProjectStore, getProjectStages } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { Sparkline } from '@/components/dashboard/Sparkline';
import { ClientProjectCompactCard } from '@/components/clients/ClientProjectCompactCard';
import { Briefcase, Search, TrendingUp, Clock, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

const statusTabs = [
  { key: 'all', label: 'Todas' },
  { key: 'active', label: 'Em andamento' },
  { key: 'risk', label: 'Atenção' },
  { key: 'completed', label: 'Concluídas' },
] as const;

const heroMotion = {
  initial: { opacity: 0, y: -10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

const contentMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, delay: 0.12, ease: 'easeOut' } },
};

/* ── KPI Chip ── */
function KpiChip({
  icon: Icon,
  label,
  value,
  sparkData,
  sparkColor,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sparkData?: number[];
  sparkColor?: string;
  tone?: 'warning' | 'positive' | 'neutral';
}) {
  const toneText = tone === 'warning' ? 'text-status-warning' : tone === 'positive' ? 'text-status-success' : 'text-foreground';

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="h-8 w-8 rounded-md bg-secondary flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className={`text-[16px] font-semibold tabular-nums leading-none ${toneText}`}>{value}</p>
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

  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const riskProjects = projects.filter(p => p.status === 'risk');
  const avgProgress = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((sum, p) => sum + getProjectProgressWithChecklist(p.id), 0) / activeProjects.length)
    : 0;

  const today = new Date();
  const nearestDeadline = activeProjects
    .map(p => differenceInCalendarDays(new Date(p.deadline), today))
    .sort((a, b) => a - b)[0];

  const tabCounts: Record<string, number> = {
    all: projects.length,
    active: projects.filter(p => ['active', 'cooling', 'paused'].includes(p.status)).length,
    risk: riskProjects.length,
    completed: projects.filter(p => ['completed', 'lost'].includes(p.status)).length,
  };

  const filtered = projects
    .filter(p => {
      if (tab === 'active') return ['active', 'cooling', 'paused'].includes(p.status);
      if (tab === 'risk') return p.status === 'risk';
      if (tab === 'completed') return ['completed', 'lost'].includes(p.status);
      return true;
    })
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.address?.toLowerCase().includes(search.toLowerCase()));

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
          </div>

          <Separator />

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-border">
            <KpiChip
              icon={Briefcase}
              label="Ativas"
              value={String(activeProjects.length)}
              sparkData={sparkActive}
              sparkColor="hsl(var(--foreground))"
            />
            <KpiChip
              icon={TrendingUp}
              label="Progresso"
              value={`${avgProgress}%`}
              sparkData={sparkProgress}
              sparkColor="hsl(var(--primary))"
              tone={avgProgress >= 50 ? 'positive' : 'neutral'}
            />
            <KpiChip
              icon={Clock}
              label="Prazo mais próx."
              value={nearestDeadline !== undefined
                ? nearestDeadline < 0 ? `${Math.abs(nearestDeadline)}d atraso` : `${nearestDeadline}d`
                : '—'
              }
              tone={nearestDeadline !== undefined && nearestDeadline < 0 ? 'warning' : 'neutral'}
            />
            <KpiChip
              icon={Shield}
              label="Em risco"
              value={String(riskProjects.length)}
              tone={riskProjects.length > 0 ? 'warning' : 'positive'}
            />
          </div>
        </div>
      </motion.div>

      {/* ═══ FILTERS ═══ */}
      <motion.div {...contentMotion} className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex gap-1 p-1 bg-muted/60 rounded-[6px] w-max">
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
              <span className="ml-1 tabular-nums text-[10px] text-muted-foreground/40">{tabCounts[t.key]}</span>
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
