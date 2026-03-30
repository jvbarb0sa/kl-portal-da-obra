import type { ProjectStatus, StageStatus, CallStatus, CostStatus, DocumentType, UserStatus } from '@/types';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const statusConfig: Record<string, { label: string; className: string; hint?: string }> = {
  // Project statuses
  active: { label: 'Em andamento', className: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20', hint: 'Projeto em execução ativa' },
  cooling: { label: 'Aguardando', className: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20', hint: 'Aguardando decisão ou recurso externo' },
  risk: { label: 'Atenção necessária', className: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20', hint: 'Projeto com risco identificado' },
  lost: { label: 'Cancelado', className: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20', hint: 'Projeto cancelado' },
  completed: { label: 'Concluído', className: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20', hint: 'Todas as etapas finalizadas' },
  paused: { label: 'Pausado', className: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20', hint: 'Execução temporariamente suspensa' },
  // Stage statuses
  pending: { label: 'Pendente', className: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20', hint: 'Ainda não iniciado' },
  in_progress: { label: 'Em Andamento', className: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20', hint: 'Trabalho em andamento' },
  blocked: { label: 'Bloqueado', className: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20', hint: 'Impedimento identificado' },
  // Call statuses
  scheduled: { label: 'Agendada', className: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20' },
  cancelled: { label: 'Cancelada', className: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20' },
  // Cost statuses
  approved: { label: 'Aprovado', className: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' },
  paid: { label: 'Pago', className: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' },
  // Document types
  contract: { label: 'Contrato', className: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20' },
  technical: { label: 'Técnico', className: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20' },
  report: { label: 'Relatório', className: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20' },
  photo: { label: 'Foto', className: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20' },
  other: { label: 'Outro', className: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20' },
  // User statuses
  invited: { label: 'Convidado', className: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20' },
  suspended: { label: 'Suspenso', className: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' },
  revoked: { label: 'Revogado', className: 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20' },
};

interface StatusBadgeProps {
  status: ProjectStatus | StageStatus | CallStatus | CostStatus | DocumentType | UserStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: 'bg-slate-50 text-slate-500 border-slate-200' };

  const badge = (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-semibold',
      config.className,
      className
    )}>
      {config.label}
    </span>
  );

  if (config.hint) {
    return (
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>{badge}</TooltipTrigger>
          <TooltipContent side="top" className="text-xs max-w-[200px]">
            {config.hint}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return badge;
}
