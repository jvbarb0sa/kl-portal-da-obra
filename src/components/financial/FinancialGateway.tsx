import { Link } from 'react-router-dom';
import { formatCurrency } from '@/lib/utils';
import { Wallet, ArrowRight, AlertTriangle, Clock, Receipt } from 'lucide-react';
import { isPast, parseISO, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Installment, Payment } from '@/hooks/useProjectFinancial';

interface Props {
  projectId: string;
  installments: Installment[];
  payments: Payment[];
  budget: number;
  overdueCount: number;
  blocksProduction: boolean;
  blocksDelivery: boolean;
}

export function FinancialGateway({
  projectId,
  installments,
  payments,
  budget,
  overdueCount,
  blocksProduction,
  blocksDelivery,
}: Props) {
  const totalContract = installments.reduce((s, i) => s + Number(i.amount), 0);
  const totalReceived = payments.reduce((s, p) => s + Number(p.amount), 0);
  const receivedPct = totalContract > 0 ? Math.round((totalReceived / totalContract) * 100) : 0;
  const pendingCount = installments.filter(i => i.status !== 'paid').length;
  const budgetUsedPct = budget > 0 ? Math.round((totalReceived / budget) * 100) : 0;

  // Next due date
  const nextDue = installments
    .filter(i => i.status !== 'paid')
    .sort((a, b) => a.due_date.localeCompare(b.due_date))[0];

  const hasAlert = blocksProduction || blocksDelivery || overdueCount > 0;
  const isEmpty = installments.length === 0;

  return (
    <Link
      to={`/internal/projects/${projectId}/financial`}
      className="group block mb-8"
    >
      <div className={`
        relative overflow-hidden rounded-2xl border transition-all duration-200
        ${hasAlert
          ? 'border-destructive/30 dark:border-destructive/20 bg-destructive/[0.02] dark:bg-destructive/[0.03]'
          : 'border-border bg-card hover:border-primary/30 dark:hover:border-primary/20'
        }
        hover:shadow-[0_8px_30px_-12px_hsl(var(--primary)/0.12)]
        group-hover:translate-y-[-1px]
      `}>
        {/* Top bar */}
        <div className="px-5 pt-5 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`
              flex items-center justify-center h-9 w-9 rounded-xl
              ${hasAlert
                ? 'bg-destructive/10 dark:bg-destructive/15'
                : 'bg-primary/8 dark:bg-primary/10'
              }
            `}>
              <Wallet className={`h-4.5 w-4.5 ${hasAlert ? 'text-destructive' : 'text-primary'}`} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground tracking-tight">Financeiro da obra</h3>
              {isEmpty ? (
                <p className="text-xs text-muted-foreground mt-0.5">Nenhuma parcela cadastrada</p>
              ) : (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {installments.length} parcela{installments.length !== 1 ? 's' : ''} · {receivedPct}% recebido
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-primary opacity-60 group-hover:opacity-100 transition-opacity">
            <span className="hidden sm:inline">Abrir painel financeiro</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>

        {!isEmpty && (
          <>
            {/* Main financial display */}
            <div className="px-5 pb-4">
              <div className="flex items-end gap-2 mb-3">
                <span className="font-mono-data text-2xl font-semibold text-foreground tracking-tight">
                  {formatCurrency(totalReceived)}
                </span>
                <span className="text-sm text-muted-foreground/60 font-normal mb-0.5">
                  / {formatCurrency(totalContract)}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-muted/50 overflow-hidden mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    hasAlert ? 'bg-destructive' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(receivedPct, 100)}%` }}
                />
              </div>

              {/* Context chips */}
              <div className="flex flex-wrap gap-2">
                {pendingCount > 0 && (
                  <ContextChip
                    icon={Receipt}
                    text={`${pendingCount} pendente${pendingCount !== 1 ? 's' : ''}`}
                    tone="muted"
                  />
                )}
                {nextDue && (
                  <ContextChip
                    icon={Clock}
                    text={`Próx. venc. ${format(parseISO(nextDue.due_date), "dd MMM", { locale: ptBR })}`}
                    tone={isPast(parseISO(nextDue.due_date)) ? 'danger' : 'muted'}
                  />
                )}
                {overdueCount > 0 && (
                  <ContextChip
                    icon={AlertTriangle}
                    text={`${overdueCount} vencida${overdueCount !== 1 ? 's' : ''}`}
                    tone="danger"
                  />
                )}
                {budget > 0 && (
                  <ContextChip
                    icon={Wallet}
                    text={`${budgetUsedPct}% do orçamento`}
                    tone="muted"
                  />
                )}
              </div>
            </div>

            {/* Blocking alerts footer */}
            {(blocksProduction || blocksDelivery) && (
              <div className="border-t border-destructive/15 dark:border-destructive/10 px-5 py-3 flex flex-wrap gap-3">
                {blocksProduction && (
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                      Produção bloqueada
                    </span>
                  </div>
                )}
                {blocksDelivery && (
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-destructive animate-pulse" />
                    <span className="text-[11px] font-semibold text-destructive">
                      Entrega bloqueada
                    </span>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {isEmpty && (
          <div className="px-5 pb-5">
            <p className="text-xs text-muted-foreground/70">
              Cadastre parcelas para acompanhar recebimentos e bloqueios operacionais.
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}

function ContextChip({ icon: Icon, text, tone }: { icon: typeof Clock; text: string; tone: 'muted' | 'danger' }) {
  return (
    <div className={`
      inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium
      ${tone === 'danger'
        ? 'bg-destructive/8 dark:bg-destructive/10 text-destructive'
        : 'bg-muted/50 dark:bg-muted/30 text-muted-foreground'
      }
    `}>
      <Icon className="h-3 w-3 shrink-0" />
      {text}
    </div>
  );
}
