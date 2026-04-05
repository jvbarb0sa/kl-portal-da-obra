import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useProjectStore } from '@/stores/projectStore';
import { GanttChart } from '@/components/GanttChart';
import { MobileTimelineFeed } from '@/components/MobileTimelineFeed';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { PageSkeleton } from '@/components/PageSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { useIsMobile } from '@/hooks/use-mobile';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarRange, Layers } from 'lucide-react';

const container = {
  animate: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

const ClientTimeline = () => {
  const { projects } = useProjectStore();
  const isMobile = useIsMobile();
  const [ready, setReady] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string>('all');

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedProject === 'all') return projects;
    return projects.filter(p => p.id === selectedProject);
  }, [projects, selectedProject]);

  const activeCount = projects.filter(p => p.status === 'active').length;

  if (!ready) return <PageSkeleton variant="timeline" />;

  if (isMobile) {
    return (
      <MobileTimelineFeed
        projects={filteredProjects}
        basePath="/client/projects"
        title="Cronograma"
        subtitle="Acompanhe o andamento das suas obras"
      />
    );
  }

  return (
    <motion.div
      className="p-5 md:p-8 space-y-6"
      variants={container}
      initial="initial"
      animate="animate"
    >
      <motion.div variants={fadeUp}>
        <PageHero title="Cronograma" subtitle="Timeline de execução das suas obras" icon={<CalendarRange />}>
          {projects.length > 0 && (
            <>
              <HeroStatChip label="Obras" value={projects.length} icon={<Layers />} />
              {activeCount > 0 && <HeroStatChip label="Ativas" value={activeCount} />}
            </>
          )}
        </PageHero>
      </motion.div>

      {projects.length === 0 ? (
        <motion.div variants={fadeUp}>
          <EmptyState
            icon={CalendarRange}
            title="Nenhum cronograma disponível"
            description="Quando suas obras estiverem em andamento, o cronograma de execução aparecerá aqui."
          />
        </motion.div>
      ) : (
        <motion.div variants={fadeUp} className="space-y-4">
          {projects.length > 1 && (
            <div className="flex items-center gap-3">
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="Filtrar por obra" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as obras</SelectItem>
                  {projects.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <GanttChart
            projects={filteredProjects}
            basePath="/client/projects"
            title="Cronograma"
            subtitle="Timeline de execução das suas obras"
            hideHeader
          />
        </motion.div>
      )}
    </motion.div>
  );
};

export default ClientTimeline;
