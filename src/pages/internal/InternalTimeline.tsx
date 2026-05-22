import { useState, useMemo } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { useClientStore } from '@/stores/clientStore';
import { GanttChart } from '@/components/GanttChart';
import { MobileTimelineFeed } from '@/components/MobileTimelineFeed';
import { useIsMobile } from '@/hooks/use-mobile';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { InternalMetricCard } from '@/components/internal/InternalMetricCard';
import { InternalPageHeader } from '@/components/internal/InternalPageHeader';
import { AlertTriangle, CheckCircle2, Clock3, Layers3 } from 'lucide-react';

const InternalTimeline = () => {
  const { clients } = useClientStore();
  const { projects } = useProjectStore();
  const isMobile = useIsMobile();
  const [selectedClientId, setSelectedClientId] = useState('all');

  const filteredProjects = selectedClientId === 'all'
    ? projects
    : projects.filter(p => p.clientId === selectedClientId);

  const counts = useMemo(() => {
    const active = filteredProjects.filter(p => p.status === 'active').length;
    const completed = filteredProjects.filter(p => p.status === 'completed').length;
    const overdue = filteredProjects.filter((p: any) => {
      if (!p.endDate) return false;
      return p.status !== 'completed' && new Date(p.endDate) < new Date();
    }).length;
    return { total: filteredProjects.length, active, completed, overdue };
  }, [filteredProjects]);

  const filterSelect = (
    <Select value={selectedClientId} onValueChange={setSelectedClientId}>
      <SelectTrigger className="w-full md:w-[220px] h-8 text-[13px] rounded-[6px]">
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
    <div className="internal-page">
      <InternalPageHeader
        eyebrow="Operação"
        title="Timeline"
        description="Visão de cronograma por empresa, status e marcos de entrega."
        stats={[
          { label: 'projetos', value: counts.total },
          { label: 'ativos', value: counts.active, tone: 'success' },
          { label: 'concluídos', value: counts.completed },
          ...(counts.overdue > 0 ? [{ label: 'atrasados', value: counts.overdue, tone: 'danger' as const }] : []),
        ]}
        actions={<div className="self-start md:self-auto">{filterSelect}</div>}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <InternalMetricCard label="Carteira filtrada" value={counts.total} detail="obras no recorte atual" icon={Layers3} />
        <InternalMetricCard label="Em execução" value={counts.active} detail="cronogramas ativos" icon={Clock3} tone="success" />
        <InternalMetricCard label="Concluídos" value={counts.completed} detail="entregas finalizadas" icon={CheckCircle2} tone="info" />
        <InternalMetricCard label="Atrasos" value={counts.overdue} detail={counts.overdue > 0 ? 'requer revisão' : 'sem atrasos no filtro'} icon={AlertTriangle} tone={counts.overdue > 0 ? 'danger' : 'neutral'} />
      </div>

      <GanttChart
        projects={filteredProjects}
        basePath="/internal/projects"
        hideHeader
      />
    </div>
  );
};

export default InternalTimeline;
