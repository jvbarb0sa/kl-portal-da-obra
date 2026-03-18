import { useNavigate } from 'react-router-dom';
import { projects, getProjectStages } from '@/data/mock';
import { cn } from '@/lib/utils';
import { format, differenceInDays, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { GanttTooltip } from '@/components/GanttTooltip';

const statusColor: Record<string, string> = {
  completed: 'bg-status-active',
  in_progress: 'bg-primary',
  pending: 'bg-muted-foreground/30',
  blocked: 'bg-status-risk',
};

const InternalTimeline = () => {
  const navigate = useNavigate();
  const allDates = projects.flatMap(p => [p.startDate, p.deadline]);
  const minDate = parseISO(allDates.sort()[0]);
  const maxDate = parseISO(allDates.sort().reverse()[0]);
  const totalDays = differenceInDays(maxDate, minDate) || 1;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Timeline</h1>
        <p className="text-sm text-muted-foreground mt-1">Visão geral dos cronogramas</p>
      </div>

      <div className="panel overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header months */}
          <div className="flex border-b border-border">
            <div className="w-48 shrink-0 px-5 py-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Projeto / Etapa</span>
            </div>
            <div className="flex-1 relative h-10">
              {Array.from({ length: 24 }, (_, i) => {
                const d = new Date(minDate);
                d.setMonth(d.getMonth() + i);
                if (d > maxDate) return null;
                const offset = (differenceInDays(d, minDate) / totalDays) * 100;
                return (
                  <div
                    key={i}
                    className="absolute top-0 h-full border-l border-border flex items-center"
                    style={{ left: `${offset}%` }}
                  >
                    <span className="text-[10px] text-muted-foreground font-mono-data px-1.5">
                      {format(d, 'MMM yy', { locale: ptBR })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Project rows */}
          {projects.map((project) => {
            const stages = getProjectStages(project.id);
            const projectStart = parseISO(project.startDate);
            const projectEnd = parseISO(project.deadline);
            const projectLeft = (differenceInDays(projectStart, minDate) / totalDays) * 100;
            const projectWidth = (differenceInDays(projectEnd, projectStart) / totalDays) * 100;

            return (
              <div key={project.id} className="border-b border-border last:border-b-0">
                {/* Project bar */}
                <div className="flex items-center hover:bg-muted/40 transition-colors cursor-pointer" onClick={() => navigate(`/internal/projects/${project.id}`)}>
                  <div className="w-48 shrink-0 px-5 py-3">
                    <p className="text-sm font-medium text-foreground truncate">{project.name}</p>
                    <p className="text-xs text-muted-foreground font-mono-data">
                      {format(projectStart, 'dd/MM/yy')} → {format(projectEnd, 'dd/MM/yy')}
                    </p>
                  </div>
                  <div className="flex-1 relative h-10 flex items-center">
                    <GanttTooltip
                      name={project.name}
                      startDate={projectStart}
                      endDate={projectEnd}
                      status={project.status}
                    >
                      <div
                        className={cn('absolute h-4 rounded-sm opacity-40 cursor-pointer hover:opacity-60 transition-opacity', `bg-status-${project.status}`)}
                        style={{ left: `${projectLeft}%`, width: `${projectWidth}%` }}
                      />
                    </GanttTooltip>
                  </div>
                </div>

                {/* Stage bars */}
                {stages.map((stage) => {
                  const stageStart = parseISO(stage.startDate);
                  const stageEnd = parseISO(stage.endDate);
                  const left = (differenceInDays(stageStart, minDate) / totalDays) * 100;
                  const width = (differenceInDays(stageEnd, stageStart) / totalDays) * 100;

                  return (
                    <div key={stage.id} className="flex items-center hover:bg-muted/30 transition-colors">
                      <div className="w-48 shrink-0 px-5 py-2 pl-10">
                        <p className="text-xs text-muted-foreground truncate">{stage.name}</p>
                      </div>
                      <div className="flex-1 relative h-8 flex items-center">
                        <GanttTooltip
                          name={stage.name}
                          startDate={stageStart}
                          endDate={stageEnd}
                          status={stage.status}
                          progress={stage.progress}
                        >
                          <div
                            className="absolute cursor-pointer"
                            style={{ left: `${left}%`, width: `${Math.max(width, 1)}%`, height: '100%' }}
                          >
                            <div
                              className={cn('absolute top-1/2 -translate-y-1/2 h-3 w-full rounded-sm', statusColor[stage.status])}
                            />
                            {stage.status === 'in_progress' && (
                              <div
                                className="absolute top-1/2 -translate-y-1/2 h-3 rounded-sm bg-primary/50"
                                style={{ width: `${Math.max((stage.progress / 100) * 100, 5)}%` }}
                              />
                            )}
                          </div>
                        </GanttTooltip>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mt-4 px-2">
        {[
          { label: 'Concluído', className: 'bg-status-active' },
          { label: 'Em Andamento', className: 'bg-primary' },
          { label: 'Pendente', className: 'bg-muted-foreground/30' },
          { label: 'Bloqueado', className: 'bg-status-risk' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div className={cn('h-2 w-6 rounded-sm', item.className)} />
            <span className="text-xs text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InternalTimeline;
