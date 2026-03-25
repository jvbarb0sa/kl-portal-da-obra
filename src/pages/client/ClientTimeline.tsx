import { useProjectStore } from '@/stores/projectStore';
import { GanttChart } from '@/components/GanttChart';
import { MobileTimelineFeed } from '@/components/MobileTimelineFeed';
import { useIsMobile } from '@/hooks/use-mobile';
import { Calendar } from 'lucide-react';

const ClientTimeline = () => {
  const { projects } = useProjectStore();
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
    <div className="p-5 md:p-8 max-w-[1200px] space-y-5">
      {/* Hero */}
      <div className="surface-hero px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Cronograma</h1>
            <p className="page-subtitle">Timeline de execução das suas obras</p>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[12px] text-muted-foreground/50">
            <Calendar className="h-3.5 w-3.5" />
            <span>{clientProjects.length} {clientProjects.length === 1 ? 'projeto' : 'projetos'}</span>
          </div>
        </div>
      </div>

      {/* Primary — Gantt */}
      <div className="surface-primary overflow-hidden">
        <GanttChart
          projects={clientProjects}
          basePath="/client/projects"
          embedded
        />
      </div>
    </div>
  );
};

export default ClientTimeline;
