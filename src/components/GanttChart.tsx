import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { format, differenceInDays, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { GanttTooltip } from '@/components/GanttTooltip';
import { getProjectStages, getProjectProgress, getTeamMember } from '@/data/mock';
import type { Project } from '@/types';

const statusColor: Record<string, string> = {
  completed: 'bg-status-active',
  in_progress: 'bg-primary',
  pending: 'bg-muted-foreground/30',
  blocked: 'bg-status-risk',
};

const statusGradient: Record<string, string> = {
  active: 'from-primary/80 to-primary/50',
  cooling: 'from-status-cooling/80 to-status-cooling/50',
  risk: 'from-status-risk/80 to-status-risk/50',
  lost: 'from-status-lost/80 to-status-lost/50',
  completed: 'from-status-active/80 to-status-active/50',
  paused: 'from-muted-foreground/60 to-muted-foreground/30',
};

interface GanttChartProps {
  projects: Project[];
  basePath: string; // '/client/projects' or '/internal/projects'
  title: string;
  subtitle: string;
}

export function GanttChart({ projects: chartProjects, basePath, title, subtitle }: GanttChartProps) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(chartProjects.map(p => [p.id, true]))
  );

  if (!chartProjects.length) return null;

  const allDates = chartProjects.flatMap(p => [p.startDate, p.deadline]);
  const sorted = [...allDates].sort();
  const minDate = parseISO(sorted[0]);
  const maxDate = parseISO(sorted[sorted.length - 1]);
  const totalDays = differenceInDays(maxDate, minDate) || 1;

  const today = new Date();
  const todayOffset = (differenceInDays(today, minDate) / totalDays) * 100;
  const showToday = todayOffset >= 0 && todayOffset <= 100;

  // Generate month markers
  const months: { date: Date; offset: number }[] = [];
  for (let i = 0; i < 36; i++) {
    const d = new Date(minDate);
    d.setMonth(d.getMonth() + i);
    if (d > maxDate) break;
    months.push({ date: d, offset: (differenceInDays(d, minDate) / totalDays) * 100 });
  }

  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </div>

      <div className="panel overflow-x-auto overflow-y-visible">
        <div className="min-w-[900px]">
          {/* Header */}
          <div className="flex border-b border-border sticky top-0 z-10 bg-card">
            <div className="w-56 shrink-0 px-5 py-3 border-r border-border bg-card sticky left-0 z-20">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Projeto / Etapa
              </span>
            </div>
            <div className="flex-1 relative h-10">
              {months.map((m, i) => (
                <div
                  key={i}
                  className="absolute top-0 h-full border-l border-border/50 flex items-end pb-2"
                  style={{ left: `${m.offset}%` }}
                >
                  <span className="text-[10px] text-muted-foreground font-mono-data px-1.5 whitespace-nowrap">
                    {format(m.date, 'MMM yy', { locale: ptBR })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Project rows */}
          {chartProjects.map((project) => {
            const stages = getProjectStages(project.id);
            const progress = getProjectProgress(project.id);
            const projectStart = parseISO(project.startDate);
            const projectEnd = parseISO(project.deadline);
            const projectLeft = (differenceInDays(projectStart, minDate) / totalDays) * 100;
            const projectWidth = (differenceInDays(projectEnd, projectStart) / totalDays) * 100;
            const isExpanded = expanded[project.id] ?? true;

            return (
              <div key={project.id} className="border-b border-border last:border-b-0">
                {/* Project row */}
                <div className="flex items-center group">
                  <div className="w-56 shrink-0 px-3 py-3 border-r border-border bg-card sticky left-0 z-10 flex items-center gap-2">
                    <button
                      onClick={() => toggleExpand(project.id)}
                      className="p-0.5 rounded hover:bg-muted transition-colors text-muted-foreground"
                    >
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p
                          className="text-sm font-medium text-foreground truncate cursor-pointer hover:text-primary transition-colors"
                          onClick={() => navigate(`${basePath}/${project.id}`)}
                        >
                          {project.name}
                        </p>
                        <span className="shrink-0 text-[10px] font-mono-data font-semibold text-primary bg-primary/10 rounded px-1.5 py-0.5">
                          {progress}%
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground font-mono-data mt-0.5">
                        {format(projectStart, 'dd/MM/yy')} → {format(projectEnd, 'dd/MM/yy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 relative h-12 flex items-center">
                    {/* Month grid lines */}
                    {months.map((m, i) => (
                      <div
                        key={i}
                        className="absolute top-0 h-full border-l border-dashed border-border/30"
                        style={{ left: `${m.offset}%` }}
                      />
                    ))}
                    {/* Today line */}
                    {showToday && (
                      <div
                        className="absolute top-0 h-full w-px z-10"
                        style={{
                          left: `${todayOffset}%`,
                          background: 'hsl(var(--primary))',
                          opacity: 0.6,
                        }}
                      />
                    )}
                    {/* Project bar */}
                    <GanttTooltip
                      name={project.name}
                      startDate={projectStart}
                      endDate={projectEnd}
                      status={project.status}
                      progress={progress}
                    >
                      <div
                        className="absolute h-7 rounded-md cursor-pointer transition-all duration-200 group-hover:shadow-md overflow-hidden"
                        style={{ left: `${projectLeft}%`, width: `${Math.max(projectWidth, 1.5)}%` }}
                        onClick={() => navigate(`${basePath}/${project.id}`)}
                      >
                        {/* Background bar */}
                        <div className={cn(
                          'absolute inset-0 rounded-md bg-gradient-to-r opacity-40',
                          statusGradient[project.status] || 'from-muted-foreground/40 to-muted-foreground/20'
                        )} />
                        {/* Progress fill */}
                        <div
                          className={cn(
                            'absolute inset-y-0 left-0 rounded-md bg-gradient-to-r',
                            statusGradient[project.status] || 'from-muted-foreground/60 to-muted-foreground/40'
                          )}
                          style={{ width: `${progress}%` }}
                        />
                        {/* Progress label inside bar */}
                        {projectWidth > 6 && (
                          <div className="absolute inset-0 flex items-center px-2">
                            <span className="text-[10px] font-mono-data font-bold text-primary-foreground drop-shadow-sm">
                              {progress}%
                            </span>
                          </div>
                        )}
                      </div>
                    </GanttTooltip>
                  </div>
                </div>

                {/* Stage rows */}
                {isExpanded && stages.map((stage) => {
                  const stageStart = parseISO(stage.startDate);
                  const stageEnd = parseISO(stage.endDate);
                  const left = (differenceInDays(stageStart, minDate) / totalDays) * 100;
                  const width = (differenceInDays(stageEnd, stageStart) / totalDays) * 100;
                  const leader = getTeamMember(stage.leaderId);

                  return (
                    <div key={stage.id} className="flex items-center hover:bg-muted/30 transition-colors">
                      <div className="w-56 shrink-0 px-3 py-2 pl-10 border-r border-border bg-card sticky left-0 z-10">
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-muted-foreground truncate flex-1">{stage.name}</p>
                          <span className="shrink-0 text-[10px] font-mono-data text-muted-foreground">
                            {stage.progress}%
                          </span>
                        </div>
                        {/* Mini progress bar */}
                        <div className="h-1 w-full rounded-full bg-muted/50 overflow-hidden mt-1">
                          <div
                            className={cn('h-full rounded-full transition-all duration-500', statusColor[stage.status] || 'bg-muted-foreground/30')}
                            style={{ width: `${stage.progress}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex-1 relative h-9 flex items-center">
                        {/* Month grid lines */}
                        {months.map((m, i) => (
                          <div
                            key={i}
                            className="absolute top-0 h-full border-l border-dashed border-border/20"
                            style={{ left: `${m.offset}%` }}
                          />
                        ))}
                        {/* Today line */}
                        {showToday && (
                          <div
                            className="absolute top-0 h-full w-px z-10"
                            style={{
                              left: `${todayOffset}%`,
                              background: 'hsl(var(--primary))',
                              opacity: 0.4,
                            }}
                          />
                        )}
                        {/* Stage bar */}
                        <GanttTooltip
                          name={stage.name}
                          startDate={stageStart}
                          endDate={stageEnd}
                          status={stage.status}
                          progress={stage.progress}
                          leader={leader?.name}
                        >
                          <div
                            className="absolute cursor-pointer"
                            style={{ left: `${left}%`, width: `${Math.max(width, 1)}%`, height: '100%' }}
                          >
                            {/* Background */}
                            <div
                              className={cn(
                                'absolute top-1/2 -translate-y-1/2 h-4 w-full rounded',
                                statusColor[stage.status] || 'bg-muted-foreground/30',
                                stage.status === 'in_progress' && 'opacity-30'
                              )}
                            />
                            {/* Progress fill for in_progress */}
                            {stage.status === 'in_progress' && (
                              <div
                                className="absolute top-1/2 -translate-y-1/2 h-4 rounded bg-primary transition-all duration-500"
                                style={{ width: `${Math.max(stage.progress, 5)}%` }}
                              />
                            )}
                            {/* Completed checkmark dot */}
                            {stage.status === 'completed' && (
                              <div className="absolute top-1/2 -translate-y-1/2 right-1 h-2 w-2 rounded-full bg-primary-foreground/80" />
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

        {/* Today marker label */}
        {showToday && (
          <div className="relative min-w-[900px] h-0">
            <div
              className="absolute -top-full text-[9px] font-mono-data font-bold text-primary bg-primary/10 rounded px-1 py-0.5 -translate-x-1/2 pointer-events-none"
              style={{ left: `calc(14rem + (100% - 14rem) * ${todayOffset / 100})` }}
            >
              Hoje
            </div>
          </div>
        )}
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
        {showToday && (
          <div className="flex items-center gap-2 ml-auto">
            <div className="h-4 w-px bg-primary opacity-60" />
            <span className="text-xs text-muted-foreground">Hoje</span>
          </div>
        )}
      </div>
    </div>
  );
}
