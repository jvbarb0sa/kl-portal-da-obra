import type { ProjectStatus, StageStatus, CallStatus, CostStatus, DocumentType, UserStatus } from '@/types';
import { cn } from '@/lib/utils';

const statusConfig: Record<string, { label: string; className: string }> = {
  // Project statuses
  active: { label: 'Ativo', className: 'bg-status-active/10 text-status-active border-status-active/20' },
  cooling: { label: 'Esfriando', className: 'bg-status-cooling/10 text-status-cooling border-status-cooling/20' },
  risk: { label: 'Risco', className: 'bg-status-risk/10 text-status-risk border-status-risk/20' },
  lost: { label: 'Perdido', className: 'bg-status-lost/10 text-status-lost border-status-lost/20' },
  completed: { label: 'Concluído', className: 'bg-status-active/10 text-status-active border-status-active/20' },
  paused: { label: 'Pausado', className: 'bg-muted text-muted-foreground border-border' },
  // Stage statuses
  pending: { label: 'Pendente', className: 'bg-muted text-muted-foreground border-border' },
  in_progress: { label: 'Em Andamento', className: 'bg-status-active/10 text-status-active border-status-active/20' },
  blocked: { label: 'Bloqueado', className: 'bg-status-risk/10 text-status-risk border-status-risk/20' },
  // Call statuses
  scheduled: { label: 'Agendada', className: 'bg-status-active/10 text-status-active border-status-active/20' },
  cancelled: { label: 'Cancelada', className: 'bg-muted text-muted-foreground border-border' },
  // Cost statuses
  approved: { label: 'Aprovado', className: 'bg-status-cooling/10 text-status-cooling border-status-cooling/20' },
  paid: { label: 'Pago', className: 'bg-status-active/10 text-status-active border-status-active/20' },
  // Document types
  contract: { label: 'Contrato', className: 'bg-primary/10 text-primary border-primary/20' },
  technical: { label: 'Técnico', className: 'bg-status-cooling/10 text-status-cooling border-status-cooling/20' },
  report: { label: 'Relatório', className: 'bg-accent text-accent-foreground border-border' },
  photo: { label: 'Foto', className: 'bg-muted text-muted-foreground border-border' },
  other: { label: 'Outro', className: 'bg-muted text-muted-foreground border-border' },
  // User statuses
  invited: { label: 'Convidado', className: 'bg-primary/10 text-primary border-primary/20' },
  suspended: { label: 'Suspenso', className: 'bg-status-cooling/10 text-status-cooling border-status-cooling/20' },
  revoked: { label: 'Revogado', className: 'bg-status-lost/10 text-status-lost border-status-lost/20' },
};

interface StatusBadgeProps {
  status: ProjectStatus | StageStatus | CallStatus | CostStatus | DocumentType | UserStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: 'bg-muted text-muted-foreground border-border' };
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium font-mono-data',
      config.className,
      className
    )}>
      {config.label}
    </span>
  );
}
