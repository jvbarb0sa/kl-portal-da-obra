import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { format, differenceInDays, parseISO, startOfMonth, endOfMonth, isSameMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { GanttTooltip } from '@/components/GanttTooltip';
import { getProjectStages } from '@/stores/projectStore';
import { getTeamMember } from '@/stores/teamStore';
import { useChecklistStore, getProjectProgressWithChecklist, getStageProgressWithChecklist } from '@/stores/checklistStore';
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
  basePath: string;
  title?: string;
  subtitle?: string;
  headerExtra?: React.ReactNode;
  hideHeader?: boolean;
}

interface MonthInfo {
  date: Date;
  offset: number;
  width: number;
  year: number;
  isCurrent: boolean;
}

export function GanttChart({ projects: chartProjects, basePath, title, subtitle, headerExtra, hideHeader }: GanttChartProps) {
  const navigate = useNavigate();
  useChecklistStore(); // subscribe to checklist changes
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

  // Generate month info with widths
  const months: MonthInfo[] = [];
  const cursor = startOfMonth(minDate);
  for (let i = 0; i < 36; i++) {
    const d = new Date(cursor);
    d.setMonth(cursor.getMonth() + i);
    if (d > maxDate) break;
    const nextMonth = new Date(d);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const monthEnd = nextMonth > maxDate ? maxDate : nextMonth;
    const offset = (differenceInDays(d < minDate ? minDate : d, minDate) / totalDays) * 100;
    const width = (differenceInDays(monthEnd, d < minDate ? minDate : d) / totalDays) * 100;
    months.push({
      date: d,
      offset,
      width,
      year: d.getFullYear(),
      isCurrent: isSameMonth(d, today),
    });
  }

  // Group months by year
  const years: { year: number; offset: number; width: number }[] = [];
  let currentYear = -1;
  for (const m of months) {
    if (m.year !== currentYear) {
      currentYear = m.year;
      years.push({ year: m.year, offset: m.offset, width: m.width });
    } else {
      years[years.length - 1].width += m.width;
    }
  }

  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="p-8">
      {!hideHeader && (
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          </div>
          {headerExtra}
        </div>
      )}

      <div className="panel overflow-x-auto overflow-y-visible">
        <div className="min-w-[900px]">
          {/* Header */}
          <div className="border-b border-border sticky top-0 z-10 bg-card">
            {/* Year row */}
            {years.length > 1 && (
              <div className="flex">
                <div className="w-56 shrink-0 border-r border-border bg-card sticky left-0 z-20" />
                <div className="flex-1 relative h-7 flex">
                  {years.map((y) => (
                    <div
                      key={y.year}
                      className="h-full flex items-center justify-center border-r border-border/40 text-[11px] font-semibold text-foreground/70 tracking-wide"
                      style={{ width: `${y.width}%`, marginLeft: y === years[0] ? `${y.offset}%` : undefined }}
                    >
                      {y.year}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Month row */}
            <div className="flex">
              <div className="w-56 shrink-0 px-5 py-2 border-r border-border bg-card sticky left-0 z-20 flex items-end">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Projeto / Etapa
                </span>
              </div>
              <div className="flex-1 relative h-9">
                {months.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      'absolute top-0 h-full border-l border-border/40 flex items-center justify-center',
                      m.isCurrent && 'bg-primary/5'
                    )}
                    style={{ left: `${m.offset}%`, width: `${m.width}%` }}
                  >
                    <span className="text-[11px] font-medium text-muted-foreground capitalize whitespace-nowrap">
                      {format(m.date, 'MMM yyyy', { locale: ptBR })}
                    </span>
                  </div>
                ))}
                {/* Today marker in header */}
                {showToday && (
                  <div
                    className="absolute top-0 h-full z-10 flex flex-col items-center pointer-events-none"
                    style={{ left: `${todayOffset}%` }}
                  >
                    <div className="text-[9px] font-mono-data font-bold text-primary-foreground bg-primary rounded px-1.5 py-0.5 -translate-x-1/2 mt-0.5 whitespace-nowrap">
                      {format(today, 'dd MMM', { locale: ptBR })}
                    </div>
                    <div className="w-px flex-1 bg-primary opacity-60" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Project rows */}
          {chartProjects.map((project) => {
            const stages = getProjectStages(project.id);
            const progress = getProjectProgressWithChecklist(project.id);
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
                      <p className="text-[11px] text-muted-foreground font-mono-data mt-0.5">
                        {format(projectStart, 'dd/MM/yyyy', { locale: ptBR })} <span className="text-foreground/40">→</span> {format(projectEnd, 'dd/MM/yyyy', { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 relative h-12 flex items-center">
                    {/* Current month highlight */}
                    {months.filter(m => m.isCurrent).map((m, i) => (
                      <div
                        key={i}
                        className="absolute top-0 h-full bg-primary/5"
                        style={{ left: `${m.offset}%`, width: `${m.width}%` }}
                      />
                    ))}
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
                        <div className={cn(
                          'absolute inset-0 rounded-md bg-gradient-to-r opacity-40',
                          statusGradient[project.status] || 'from-muted-foreground/40 to-muted-foreground/20'
                        )} />
                        <div
                          className={cn(
                            'absolute inset-y-0 left-0 rounded-md bg-gradient-to-r',
                            statusGradient[project.status] || 'from-muted-foreground/60 to-muted-foreground/40'
                          )}
                          style={{ width: `${progress}%` }}
                        />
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
                  const stageProgress = getStageProgressWithChecklist(stage);

                  return (
                    <div key={stage.id} className="flex items-center hover:bg-muted/30 transition-colors">
                      <div className="w-56 shrink-0 px-3 py-2 pl-10 border-r border-border bg-card sticky left-0 z-10">
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-muted-foreground truncate flex-1">{stage.name}</p>
                          <span className="shrink-0 text-[10px] font-mono-data text-muted-foreground">
                            {stageProgress}%
                          </span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-muted/50 overflow-hidden mt-1">
                          <div
                            className={cn('h-full rounded-full transition-all duration-500', statusColor[stage.status] || 'bg-muted-foreground/30')}
                            style={{ width: `${stageProgress}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex-1 relative h-9 flex items-center">
                        {/* Current month highlight */}
                        {months.filter(m => m.isCurrent).map((m, i) => (
                          <div
                            key={i}
                            className="absolute top-0 h-full bg-primary/5"
                            style={{ left: `${m.offset}%`, width: `${m.width}%` }}
                          />
                        ))}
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
                          progress={stageProgress}
                          leader={leader?.name}
                        >
                          <div
                            className="absolute cursor-pointer"
                            style={{ left: `${left}%`, width: `${Math.max(width, 1)}%`, height: '100%' }}
                          >
                            <div
                              className={cn(
                                'absolute top-1/2 -translate-y-1/2 h-4 w-full rounded',
                                statusColor[stage.status] || 'bg-muted-foreground/30',
                                stage.status === 'in_progress' && 'opacity-30'
                              )}
                            />
                            {stage.status === 'in_progress' && (
                              <div
                                className="absolute top-1/2 -translate-y-1/2 h-4 rounded bg-primary transition-all duration-500"
                                style={{ width: `${Math.max(stageProgress, 5)}%` }}
                              />
                            )}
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