import { useProjectStore } from '@/stores/projectStore';
import { GanttChart } from '@/components/GanttChart';

const ClientTimeline = () => {
  const { projects } = useProjectStore();
  const clientProjects = projects.filter(p => p.clientId === 'c1');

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
