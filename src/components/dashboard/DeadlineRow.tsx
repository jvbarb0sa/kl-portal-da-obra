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

  const barColor = isLate ? 'bg-destructive' : isUrgent ? 'bg-amber-500' : 'bg-emerald-500';

  const label = isLate
    ? `${Math.abs(daysLeft)}d atrasado`
    : `${daysLeft}d`;

  const contextLabel = isLate
    ? 'Prazo ultrapassado'
    : isUrgent
      ? 'Prazo próximo'
      : 'Dentro do prazo';

  const contextClass = isLate
    ? 'text-destructive font-semibold'
    : isUrgent
      ? 'text-amber-600 dark:text-amber-400 font-semibold'
      : 'text-muted-foreground/60';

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
      <span className={`text-[11px] font-bold whitespace-nowrap ${
        isLate ? 'text-destructive' : isUrgent ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'
      }`}>
        {label}
      </span>
    </Link>
  );
}
