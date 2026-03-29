import { useProjectStore } from '@/stores/projectStore';
import { GanttChart } from '@/components/GanttChart';
import { MobileTimelineFeed } from '@/components/MobileTimelineFeed';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { useIsMobile } from '@/hooks/use-mobile';
import { CalendarRange } from 'lucide-react';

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
    <div className="p-5 md:p-8 space-y-6">
      <PageHero variant="orange" title="Cronograma" subtitle="Timeline de execução das suas obras" icon={<CalendarRange />}>
        {clientProjects.length > 0 && (
          <HeroStatChip label="Obras" value={clientProjects.length} />
        )}
      </PageHero>
      <GanttChart
        projects={clientProjects}
        basePath="/client/projects"
        title="Cronograma"
        subtitle="Timeline de execução das suas obras"
        hideHeader
      />
    </div>
  );
};

export default ClientTimeline;
