import { useState, useEffect } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { GanttChart } from '@/components/GanttChart';
import { MobileTimelineFeed } from '@/components/MobileTimelineFeed';
import { PageSkeleton } from '@/components/PageSkeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { motion } from 'framer-motion';

const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.12, ease: 'easeOut' } },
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
    <motion.div className="p-5 md:p-8 space-y-4" initial="initial" animate="animate" variants={fadeIn}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[22px] font-semibold tracking-[-0.4px] text-foreground">Cronograma</h1>
      </div>
      <GanttChart
        projects={clientProjects}
        basePath="/client/projects"
        title="Cronograma"
        hideHeader
      />
    </motion.div>
  );
};

export default ClientTimeline;
