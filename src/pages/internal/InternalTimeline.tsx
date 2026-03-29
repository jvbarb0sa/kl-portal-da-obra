import { useState } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { useClientStore } from '@/stores/clientStore';
import { GanttChart } from '@/components/GanttChart';
import { MobileTimelineFeed } from '@/components/MobileTimelineFeed';
import { useIsMobile } from '@/hooks/use-mobile';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHero } from '@/components/PageHero';

const InternalTimeline = () => {
  const { clients } = useClientStore();
  const { projects } = useProjectStore();
  const isMobile = useIsMobile();
  const [selectedClientId, setSelectedClientId] = useState('all');

  const filteredProjects = selectedClientId === 'all'
    ? projects
    : projects.filter(p => p.clientId === selectedClientId);

  const filterSelect = (
    <Select value={selectedClientId} onValueChange={setSelectedClientId}>
      <SelectTrigger className="w-full md:w-[220px]">
        <SelectValue placeholder="Todas as empresas" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">Todas as empresas</SelectItem>
        {clients.map(c => (
          <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  if (isMobile) {
    return (
      <MobileTimelineFeed
        projects={filteredProjects}
        basePath="/internal/projects"
        title="Timeline"
        subtitle="Visão geral dos cronogramas"
        headerExtra={filterSelect}
      />
    );
  }

  return (
    <div className="p-5 md:p-7 space-y-6">
      <PageHero title="Timeline" subtitle="Visão geral dos cronogramas">
        {filterSelect}
      </PageHero>
      <GanttChart
        projects={filteredProjects}
        basePath="/internal/projects"
        hideHeader
      />
    </div>
  );
};

export default InternalTimeline;
