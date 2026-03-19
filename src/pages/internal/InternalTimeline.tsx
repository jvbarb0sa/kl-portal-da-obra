import { useState } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { useClientStore } from '@/stores/clientStore';
import { GanttChart } from '@/components/GanttChart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const InternalTimeline = () => {
  const { clients } = useClientStore();
  const { projects } = useProjectStore();
  const [selectedClientId, setSelectedClientId] = useState('all');

  const filteredProjects = selectedClientId === 'all'
    ? projects
    : projects.filter(p => p.clientId === selectedClientId);

  return (
    <GanttChart
      projects={filteredProjects}
      basePath="/internal/projects"
      title="Timeline"
      subtitle="Visão geral dos cronogramas"
      headerExtra={
        <Select value={selectedClientId} onValueChange={setSelectedClientId}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Todas as empresas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as empresas</SelectItem>
            {clients.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    />
  );
};

export default InternalTimeline;
