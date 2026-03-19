import { useProjectStore } from '@/stores/projectStore';
import { GanttChart } from '@/components/GanttChart';
import { MobileTimelineFeed } from '@/components/MobileTimelineFeed';
import { useIsMobile } from '@/hooks/use-mobile';

const ClientTimeline = () => {
  const { projects } = useProjectStore();
  // RLS already scopes projects to accessible ones
  const clientProjects = projects;
  const isMobile = useIsMobile();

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
    <GanttChart
      projects={clientProjects}
      basePath="/client/projects"
      title="Cronograma"
      subtitle="Acompanhe o andamento das suas obras"
    />
  );
};

export default ClientTimeline;
