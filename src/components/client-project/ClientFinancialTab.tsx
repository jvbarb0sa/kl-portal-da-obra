import { useInstallments, usePayments, type Installment, type Payment } from '@/hooks/useProjectFinancial';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

const statusConfig: Record<string, { label: string; class: string; icon: typeof Clock }> = {
  pending: { label: 'Pendente', class: 'bg-secondary text-muted-foreground', icon: Clock },
  partial: { label: 'Parcial', class: 'bg-amber-500/14 text-amber-700 dark:text-amber-300', icon: AlertTriangle },
  paid: { label: 'Pago', class: 'bg-emerald-500/14 text-emerald-700 dark:text-emerald-300', icon: CheckCircle2 },
  overdue: { label: 'Atrasado', class: 'bg-red-500/14 text-red-700 dark:text-red-300', icon: AlertTriangle },
};

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

interface ClientFinancialTabProps {
  projectId: string;
  budget: number;
}

export function ClientFinancialTab({ projectId, budget }: ClientFinancialTabProps) {
  const { data: installments, isLoading: loadingI } = useInstallments(projectId);
  const { data: payments, isLoading: loadingP } = usePayments(projectId);

  if (loadingI || loadingP) {
    return (
      <div className="space-y-4 p-1">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-[6px]" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-5 w-20 rounded-[6px]" />
          </div>
        ))}
      </div>
    );
  }

  const items = installments || [];
  const allPayments = payments || [];

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="h-14 w-14 rounded-[6px] bg-muted flex items-center justify-center mb-4">
          <DollarSign className="h-6 w-6 text-muted-foreground/30" />
        </div>
        <h3 className="text-[15px] font-semibold text-foreground mb-1">Sem parcelas cadastradas</h3>
        <p className="text-[13px] text-muted-foreground/60 max-w-[340px]">
          O cronograma financeiro aparecerá aqui quando a equipe cadastrar as parcelas.
        </p>
      </div>
    );
  }

  const totalAmount = items.reduce((s, i) => s + i.amount, 0);
  const totalPaid = allPayments.reduce((s, p) => s + p.amount, 0);
  const paidPct = totalAmount > 0 ? Math.round((totalPaid / totalAmount) * 100) : 0;
  const overdue = items.filter(i => i.status === 'overdue').length;

  return (
    <div className="space-y-5">
      {/* Summary strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <SummaryCard label="Total do contrato" value={formatBRL(totalAmount)} />
        <SummaryCard label="Pago" value={formatBRL(totalPaid)} accent={paidPct >= 100 ? 'positive' : undefined} />
        <SummaryCard label="Parcelas" value={`${items.length}`} />
        <SummaryCard label="Em atraso" value={`${overdue}`} accent={overdue > 0 ? 'warning' : undefined} />
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-[11px] text-muted-foreground/70">Progresso financeiro</span>
          <span className="font-mono text-[13px] font-extrabold text-foreground tabular-nums">{paidPct}%</span>
        </div>
        <div className="h-[6px] bg-foreground/[0.055] dark:bg-foreground/[0.10] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 bg-emerald-500"
            style={{ width: `${Math.max(paidPct, 2)}%` }}
          />
        </div>
      </div>

      {/* Installments list */}
      <div className="divide-y divide-border border border-border rounded-[6px] bg-card overflow-hidden">
        {items.map((inst) => {
          const instPayments = allPayments.filter(p => p.installment_id === inst.id);
          const received = instPayments.reduce((s, p) => s + p.amount, 0);
          const config = statusConfig[inst.status] || statusConfig.pending;
          const StatusIcon = config.icon;

          return (
            <div key={inst.id} className="px-4 md:px-5 py-3.5 flex items-center gap-4">
              <div className="h-9 w-9 rounded-[6px] bg-muted flex items-center justify-center shrink-0">
                <span className="text-[11px] font-bold text-muted-foreground tabular-nums">{inst.order}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-foreground truncate">{inst.description}</p>
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  Vencimento: {format(new Date(inst.due_date), "dd MMM yyyy", { locale: ptBR })}
                  {received > 0 && inst.status !== 'paid' && (
                    <span className="ml-2 text-emerald-600 dark:text-emerald-400">· {formatBRL(received)} recebido</span>
                  )}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[13px] font-semibold text-foreground tabular-nums font-mono">{formatBRL(inst.amount)}</p>
              </div>
              <Badge variant="outline" className={`gap-1 text-[10px] h-5 shrink-0 border-0 ${config.class}`}>
                <StatusIcon className="h-3 w-3" />
                {config.label}
              </Badge>
            </div>
          );
        })}
      </div>

      {overdue > 0 && (
        <div className="flex items-center gap-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 rounded-[6px] px-5 py-4">
          <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
          <p className="text-[12px] text-red-800 dark:text-red-200">
            Existem <strong>{overdue}</strong> {overdue === 1 ? 'parcela em atraso' : 'parcelas em atraso'}. Entre em contato com a equipe para regularização.
          </p>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, accent }: { label: string; value: string; accent?: 'positive' | 'warning' }) {
  return (
    <div className="bg-card border border-border rounded-[6px] p-3.5">
      <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground/60 block mb-1">{label}</span>
      <span className={`text-[15px] font-bold tabular-nums font-mono ${
        accent === 'positive' ? 'text-emerald-600 dark:text-emerald-400' :
        accent === 'warning' ? 'text-red-600 dark:text-red-400' : 'text-foreground'
      }`}>
        {value}
      </span>
    </div>
  );
}
