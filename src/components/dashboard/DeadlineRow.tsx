import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Project } from '@/types';

interface DeadlineRowProps {
  project: Project;
  daysLeft: number;
}

export function DeadlineRow({ project, daysLeft }: DeadlineRowProps) {
  const isLate = daysLeft < 0;
  const isUrgent = daysLeft >= 0 && daysLeft < 7;
  const isNear = daysLeft >= 7 && daysLeft < 30;

  const barColor = isLate ? 'bg-destructive' : isUrgent ? 'bg-amber-500' : isNear ? 'bg-amber-400' : 'bg-emerald-500';

  const label = isLate
    ? `${Math.abs(daysLeft)}d atrasado`
    : `${daysLeft}d`;

  const contextLabel = isLate
    ? 'Prazo ultrapassado'
    : isUrgent
      ? 'Prazo crítico'
      : isNear
        ? 'Prazo próximo'
        : 'Dentro do prazo';

  const contextClass = isLate
    ? 'text-destructive font-semibold'
    : isUrgent
      ? 'text-amber-600 dark:text-amber-400 font-semibold'
      : isNear
        ? 'text-amber-500 dark:text-amber-400 font-medium'
        : 'text-emerald-600 dark:text-emerald-400 font-medium';

  const daysClass = isLate
    ? 'text-destructive'
    : isUrgent
      ? 'text-amber-600 dark:text-amber-400'
      : isNear
        ? 'text-amber-500 dark:text-amber-400'
        : 'text-emerald-600 dark:text-emerald-400';

  return (
    <Link
      to={`/internal/projects/${project.id}`}
      className="flex items-center gap-3 px-5 py-3 hover:bg-accent/30 transition-colors"
    >
      <div className={`w-[3px] h-8 rounded-full ${barColor}`} />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-foreground truncate">{project.name}</p>
        <p className="text-[11px] text-muted-foreground/60">
          {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
          <span className="mx-1.5">·</span>
          <span className={contextClass}>{contextLabel}</span>
        </p>
      </div>
      <span className={`text-[11px] font-semibold whitespace-nowrap ${daysClass}`}>
        {label}
      </span>
    </Link>
  );
}
