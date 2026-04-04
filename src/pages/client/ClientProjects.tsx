import { useState } from 'react';
import { motion } from 'framer-motion';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { ProjectCard } from '@/components/ProjectCard';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { Briefcase, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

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

const ClientProjects = () => {
  const { projects } = useProjectStore();
  useChecklistStore();
  const [tab, setTab] = useState<string>('all');
  const [search, setSearch] = useState('');

  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const avgProgress = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((sum, p) => sum + getProjectProgressWithChecklist(p.id), 0) / activeProjects.length)
    : 0;

  const tabCounts: Record<string, number> = {
    all: projects.length,
    active: projects.filter(p => ['active', 'cooling', 'paused'].includes(p.status)).length,
    risk: projects.filter(p => p.status === 'risk').length,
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

  return (
    <div className="p-5 md:p-8 space-y-5">
      {/* Hero */}
      <motion.div {...heroMotion}>
        <PageHero
          title="Minhas Obras"
          subtitle={`${projects.length} ${projects.length === 1 ? 'obra vinculada' : 'obras vinculadas'} à sua conta`}
          icon={<Briefcase />}
        >
          {activeProjects.length > 0 && (
            <div className="flex items-center gap-3">
              <HeroStatChip label="Ativas" value={activeProjects.length} />
              <HeroStatChip label="Progresso" value={`${avgProgress}%`} />
            </div>
          )}
        </PageHero>
      </motion.div>

      {/* Filters */}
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

      {/* Projects grid */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.26, delay: 0.24, ease: 'easeOut' } }}
      >
        {filtered.length > 0 ? (
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))' }}>
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="surface-primary flex flex-col items-center justify-center py-20 text-center">
            <div className="h-14 w-14 rounded-[6px] bg-muted flex items-center justify-center mb-4">
              <Briefcase className="h-6 w-6 text-muted-foreground/30" />
            </div>
            <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhuma obra vinculada</h3>
            <p className="text-[13px] text-muted-foreground/60 max-w-[340px]">
              As obras vinculadas à sua conta aparecerão aqui quando forem atribuídas pela equipe KL.
            </p>
          </div>
        ) : (
          <div className="surface-primary flex flex-col items-center justify-center py-16 text-center">
            <p className="text-[13px] text-muted-foreground/60">Nenhuma obra encontrada para este filtro.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ClientProjects;
