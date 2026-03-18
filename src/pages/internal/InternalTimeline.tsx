import { projects } from '@/data/mock';
import { GanttChart } from '@/components/GanttChart';

const InternalTimeline = () => {
  return (
    <GanttChart
      projects={projects}
      basePath="/internal/projects"
      title="Timeline"
      subtitle="Visão geral dos cronogramas"
    />
  );
};

export default InternalTimeline;
