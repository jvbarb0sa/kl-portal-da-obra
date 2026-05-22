import { Link } from 'react-router-dom';
import { differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarClock, LayoutGrid, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/StatusBadge';
import { cn, formatCurrency } from '@/lib/utils';
import { getProjectStages, getProjectSpent } from '@/stores/projectStore';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getClient } from '@/stores/clientStore';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Project } from '@/types';

interface Props {
  project: Project;
  onEdit: (p: Project) => void;
  onDelete: (p: Project) => void;
}

export function ProjectTableRow({ project, onEdit, onDelete }: Props) {
  const client = getClient(project.clientId);
  const progress = getProjectProgressWithChecklist(project.id);
  const stages = getProjectStages(project.id);
  const currentStage = stages.find(s => s.id === project.currentStageId);
  const spent = getProjectSpent(project.id);
  const overBudget = spent > project.budget;
  const budgetPct = project.budget > 0 ? Math.min(100, Math.round((spent / project.budget) * 100)) : 0;
  const daysToDeadline = differenceInCalendarDays(new Date(project.deadline), new Date());
  const completedStages = stages.filter(s => s.status === 'completed').length;
  const deadlineTone = daysToDeadline < 0 ? 'danger' : daysToDeadline <= 30 ? 'warning' : 'neutral';

  return (
    <tr className="group hover:bg-accent/25 transition-colors">
      <td className="px-4 py-3.5 align-top">
        <div className="min-w-[190px]">
          <Link to={`/internal/projects/${project.id}`} className="text-[13.5px] font-semibold text-foreground hover:text-primary transition-colors">
            {project.name}
          </Link>
          <p className="mt-1 truncate text-[11px] text-muted-foreground">
            {[project.neighborhood, project.city].filter(Boolean).join(' · ') || project.address || 'Endereço não informado'}
          </p>
        </div>
      </td>
      <td className="px-4 py-3.5 align-top">
        <p className="text-[12.5px] font-medium text-foreground">{client?.company || '-'}</p>
        <p className="mt-1 text-[11px] text-muted-foreground">{client?.name || 'Contato não informado'}</p>
      </td>
      <td className="px-4 py-3.5 align-top"><StatusBadge status={project.status} /></td>
      <td className="px-4 py-3.5 align-top">
        <p className="max-w-[160px] truncate text-[12.5px] text-foreground">
          {currentStage?.name || <span className="text-muted-foreground/50">Sem etapa ativa</span>}
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {stages.length > 0 ? `${completedStages}/${stages.length} etapas concluídas` : 'Etapas não cadastradas'}
        </p>
      </td>
      <td className="px-4 py-3.5 align-top">
        <div className="min-w-[130px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-muted-foreground">Avanço</span>
            <span className="tabular-nums text-[12px] font-semibold text-foreground">{progress}%</span>
          </div>
          <div className="mt-1.5 h-[6px] bg-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                background: progress >= 70 ? 'hsl(var(--status-success))' : progress < 30 ? 'hsl(var(--status-warning))' : 'hsl(var(--status-info))',
              }}
            />
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 text-right hidden lg:table-cell align-top">
        <p className="tabular-nums text-[13px] font-medium text-foreground">{formatCurrency(project.budget)}</p>
        <p className={cn('tabular-nums text-[11px]', overBudget ? 'text-destructive font-semibold' : 'text-muted-foreground')}>
          {formatCurrency(spent)} gasto
        </p>
        <div className="ml-auto mt-1.5 h-[4px] w-[110px] overflow-hidden rounded-full bg-border">
          <div
            className={cn('h-full rounded-full', overBudget ? 'bg-destructive' : 'bg-status-success')}
            style={{ width: `${budgetPct}%` }}
          />
        </div>
      </td>
      <td className="px-4 py-3.5 text-right hidden lg:table-cell align-top">
        <div className={cn(
          'inline-flex items-center gap-1 rounded-[6px] border px-2 py-1 text-[11px] font-medium tabular-nums',
          deadlineTone === 'danger' && 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400',
          deadlineTone === 'warning' && 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400',
          deadlineTone === 'neutral' && 'border-border bg-secondary/40 text-muted-foreground',
        )}>
          <CalendarClock className="h-3 w-3" />
          {daysToDeadline < 0 ? `${Math.abs(daysToDeadline)}d atraso` : `${daysToDeadline}d`}
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {format(new Date(project.deadline), 'dd MMM yyyy', { locale: ptBR })}
        </p>
      </td>
      <td className="px-3 py-3.5 text-center align-top">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to={`/internal/projects/${project.id}`}>
                <LayoutGrid className="h-4 w-4 mr-2" /> Ver projeto
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(project)}>
              <Pencil className="h-4 w-4 mr-2" /> Editar
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(project)}>
              <Trash2 className="h-4 w-4 mr-2" /> Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
}
