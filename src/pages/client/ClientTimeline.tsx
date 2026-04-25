import { useState, useEffect } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { GanttChart } from '@/components/GanttChart';
import { MobileTimelineFeed } from '@/components/MobileTimelineFeed';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { PageSkeleton } from '@/components/PageSkeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { CalendarRange } from 'lucide-react';
import { motion } from 'framer-motion';

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
};

const ClientTimeline = () => {
  const { projects } = useProjectStore();
  const clientProjects = projects;
  const isMobile = useIsMobile();

  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  if (!ready) {
    return <PageSkeleton variant="timeline" />;
  }

  if (isMobile) {
    return (
      <MobileTimelineFeed
        projects={clientProjects}
        basePath="/client/projects"
        title="Cronograma"
        subtitle="Acompanhe o andamento das suas obras"
      />
    );
  }

  return (
    <motion.div className="p-5 md:p-8 space-y-6" initial="initial" animate="animate" variants={stagger}>
      <motion.div variants={fadeUp}>
        <PageHero title="Cronograma" subtitle="Timeline de execução das suas obras" icon={<CalendarRange />}>
          {clientProjects.length > 0 && (
            <HeroStatChip label="Obras" value={clientProjects.length} />
          )}
        </PageHero>
      </motion.div>
      <motion.div variants={fadeUp}>
        <GanttChart
          projects={clientProjects}
          basePath="/client/projects"
          title="Cronograma"
          subtitle="Timeline de execução das suas obras"
          hideHeader
        />
      </motion.div>
    </motion.div>
  );
};

export default ClientTimeline;
