import { Link } from 'react-router-dom';
import { differenceInCalendarDays, format } from 'date-fns';
import { CalendarClock, LayoutGrid, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/StatusBadge';
import { cn, formatCurrency } from '@/lib/utils';
import { getProjectStages } from '@/stores/projectStore';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getClient } from '@/stores/clientStore';
import { motion } from 'framer-motion';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Project } from '@/types';

interface Props {
  project: Project;
  index: number;
  onEdit: (p: Project) => void;
  onDelete: (p: Project) => void;
}

function formatCompactCurrency(value: number) {
  if (value >= 1_000_000) {
    return `R$ ${(value / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  }

  if (value >= 1_000) {
    return `R$ ${(value / 1_000).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} mil`;
  }

  return formatCurrency(value);
}

export function ProjectMobileCard({ project, index, onEdit, onDelete }: Props) {
  const client = getClient(project.clientId);
  const progress = getProjectProgressWithChecklist(project.id);
  const stages = getProjectStages(project.id);
  const currentStage = stages.find(s => s.id === project.currentStageId);
  const daysToDeadline = differenceInCalendarDays(new Date(project.deadline), new Date());
  const completedStages = stages.filter(s => s.status === 'completed').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="rounded-[8px] border border-border bg-card overflow-hidden relative"
    >
      {/* Progress accent line */}
      <div className="h-[3px] bg-border">
        <div
          className="h-full transition-all duration-500"
          style={{
            width: `${progress}%`,
            background: progress >= 70
              ? 'hsl(var(--chart-2))'
              : progress < 30
                ? 'hsl(var(--destructive))'
                : 'hsl(var(--primary))',
          }}
        />
      </div>

      <Link to={`/internal/projects/${project.id}`} className="block px-4 py-3.5 active:bg-accent/40 transition-colors">
        <div className="flex items-start justify-between gap-2 pr-7 mb-2.5">
          <div className="min-w-0 flex-1">
            <h3 className="text-[13px] font-semibold text-foreground truncate">{project.name}</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{client?.company || 'Cliente não informado'}</p>
          </div>
          <div className="shrink-0">
            <StatusBadge status={project.status} />
          </div>
        </div>

        {/* Mini stage segments */}
        {stages.length > 0 && (
          <div className="flex gap-0.5 mb-2.5">
            {stages.map(stage => {
              const isCurrent = stage.id === project.currentStageId;
              return (
                <div
                  key={stage.id}
                  className="h-[3px] flex-1 rounded-full"
                  style={{
                    background: stage.status === 'completed'
                      ? 'hsl(var(--chart-2))'
                      : isCurrent
                        ? 'hsl(var(--primary))'
                        : 'hsl(var(--border))',
                    opacity: stage.status === 'completed' || isCurrent ? 1 : 0.5,
                  }}
                />
              );
            })}
          </div>
        )}

        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-foreground">{currentStage?.name || 'Sem etapa ativa'}</p>
            <p className="text-[10px] text-muted-foreground">
              {stages.length > 0 ? `${completedStages}/${stages.length} etapas` : 'Etapas não cadastradas'}
            </p>
          </div>
          <span className="tabular-nums text-[12px] font-semibold text-foreground">{progress}%</span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-[10.5px]">
          <div className="rounded-[6px] bg-secondary/45 px-2 py-1.5">
            <p className="text-muted-foreground">Prazo</p>
            <p className={cn('mt-0.5 flex items-center gap-1 font-semibold tabular-nums', daysToDeadline < 0 ? 'text-destructive' : daysToDeadline <= 30 ? 'text-amber-600' : 'text-foreground')}>
              <CalendarClock className="h-3 w-3" />
              {daysToDeadline < 0 ? `${Math.abs(daysToDeadline)}d` : `${daysToDeadline}d`}
            </p>
          </div>
          <div className="rounded-[6px] bg-secondary/45 px-2 py-1.5">
            <p className="text-muted-foreground">Entrega</p>
            <p className="mt-0.5 font-semibold text-foreground tabular-nums">{format(new Date(project.deadline), 'dd/MM/yy')}</p>
          </div>
          <div className="rounded-[6px] bg-secondary/45 px-2 py-1.5">
            <p className="text-muted-foreground">Contrato</p>
            <p className="mt-0.5 font-semibold text-foreground tabular-nums">{formatCompactCurrency(project.budget)}</p>
          </div>
        </div>
      </Link>

      {/* Dropdown */}
      <div className="absolute top-4 right-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <MoreHorizontal className="h-3.5 w-3.5" />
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
      </div>
    </motion.div>
  );
}
