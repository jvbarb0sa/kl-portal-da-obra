import { useState } from 'react';
import { isPast, parseISO, differenceInDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Wallet, Plus, Upload, Shield, ShieldAlert, AlertTriangle,
  TrendingDown, ChevronDown, CalendarClock, Ban, PieChart
} from 'lucide-react';
import type { Installment, Payment } from '@/hooks/useProjectFinancial';

interface Props {
  installments: Installment[];
  payments: Payment[];
  budget: number;
  projectProgress: number;
  onAddClick: () => void;
  onImportClick: () => void;
}

type RiskLevel = 'low' | 'medium' | 'high';

interface RiskFactor {
  label: string;
  detail: string;
  points: number;
}

function computeRisk(installments: Installment[], payments: Payment[], projectProgress: number) {
  const factors: RiskFactor[] = [];
  let score = 0;

  const getPaid = (id: string) =>
    payments.filter(p => p.installment_id === id).reduce((s, p) => s + Number(p.amount), 0);

  const totalContract = installments.reduce((s, i) => s + Number(i.amount), 0);
  const totalReceived = payments.reduce((s, p) => s + Number(p.amount), 0);
  const receivedPct = totalContract > 0 ? (totalReceived / totalContract) * 100 : 0;

  const overdueInstallments = installments.filter(i => {
    const paid = getPaid(i.id);
    return paid < Number(i.amount) && isPast(parseISO(i.due_date));
  });

  if (overdueInstallments.length > 0) {
    const totalOverdueValue = overdueInstallments.reduce((s, i) => s + (Number(i.amount) - getPaid(i.id)), 0);
    const maxDays = Math.max(...overdueInstallments.map(i => Math.abs(differenceInDays(new Date(), parseISO(i.due_date)))));
    const pts = Math.min(overdueInstallments.length * 15 + Math.min(maxDays, 30), 40);
    score += pts;
    factors.push({
      label: `${overdueInstallments.length} parcela${overdueInstallments.length > 1 ? 's' : ''} vencida${overdueInstallments.length > 1 ? 's' : ''}`,
      detail: `${formatCurrency(totalOverdueValue)} em atraso · até ${maxDays} dias`,
      points: pts,
    });
  }

  const gap = projectProgress - receivedPct;
  if (gap > 20 && totalContract > 0) {
    const pts = Math.min(Math.round(gap * 0.8), 30);
    score += pts;
    factors.push({
      label: 'Gap físico > financeiro',
      detail: `Obra ${Math.round(projectProgress)}% vs recebido ${Math.round(receivedPct)}% (gap ${Math.round(gap)}pp)`,
      points: pts,
    });
  }

  const blockedProdValue = installments
    .filter(i => i.blocks_production && getPaid(i.id) < Number(i.amount))
    .reduce((s, i) => s + (Number(i.amount) - getPaid(i.id)), 0);
  const blockedDelivValue = installments
    .filter(i => i.blocks_delivery && getPaid(i.id) < Number(i.amount))
    .reduce((s, i) => s + (Number(i.amount) - getPaid(i.id)), 0);

  if (blockedDelivValue > 0) {
    score += 25;
    factors.push({ label: 'Entrega bloqueada', detail: `${formatCurrency(blockedDelivValue)} pendente para liberar entrega`, points: 25 });
  } else if (blockedProdValue > 0) {
    score += 15;
    factors.push({ label: 'Produção bloqueada', detail: `${formatCurrency(blockedProdValue)} pendente para liberar produção`, points: 15 });
  }

  if (installments.length > 0 && installments.every(i => !i.blocks_production && !i.blocks_delivery)) {
    score += 5;
    factors.push({ label: 'Sem regras de bloqueio', detail: 'Nenhuma parcela com regra operacional configurada', points: 5 });
  }

  const level: RiskLevel = score >= 50 ? 'high' : score >= 20 ? 'medium' : 'low';
  return { score: Math.min(score, 100), level, factors };
}

const riskConfig: Record<RiskLevel, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  low: { label: 'Baixo', color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-100/60 dark:bg-emerald-900/30', border: 'border-emerald-300 dark:border-emerald-700', icon: <Shield className="h-3.5 w-3.5" /> },
  medium: { label: 'Médio', color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-100/60 dark:bg-amber-900/30', border: 'border-amber-300 dark:border-amber-700', icon: <AlertTriangle className="h-3.5 w-3.5" /> },
  high: { label: 'Alto', color: 'text-red-700 dark:text-red-400', bg: 'bg-red-100/60 dark:bg-red-900/30', border: 'border-red-300 dark:border-red-700', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
};

export function FinancialHero({ installments, payments, budget, projectProgress, onAddClick, onImportClick }: Props) {
  const [riskOpen, setRiskOpen] = useState(false);

  const totalContract = installments.reduce((s, i) => s + Number(i.amount), 0);
  const totalReceived = payments.reduce((s, p) => s + Number(p.amount), 0);
  const receivedPct = totalContract > 0 ? Math.round((totalReceived / totalContract) * 100) : 0;

  const paidCount = installments.filter(i => {
    const paid = payments.filter(p => p.installment_id === i.id).reduce((s, p) => s + Number(p.amount), 0);
    return paid >= Number(i.amount);
  }).length;

  const overdueCount = installments.filter(i => {
    const paid = payments.filter(p => p.installment_id === i.id).reduce((s, p) => s + Number(p.amount), 0);
    return paid < Number(i.amount) && isPast(parseISO(i.due_date));
  }).length;

  const pendingInstallments = installments.filter(i => {
    const paid = payments.filter(p => p.installment_id === i.id).reduce((s, p) => s + Number(p.amount), 0);
    return paid < Number(i.amount);
  });

  const nextDue = pendingInstallments
    .filter(i => !isPast(parseISO(i.due_date)))
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())[0];

  const budgetPct = budget > 0 ? Math.round((totalContract / budget) * 100) : 0;

  const blocksProduction = installments.some(i => i.blocks_production && pendingInstallments.some(p => p.id === i.id));
  const blocksDelivery = installments.some(i => i.blocks_delivery && pendingInstallments.some(p => p.id === i.id));

  const hasInstallments = installments.length > 0;
  const risk = hasInstallments ? computeRisk(installments, payments, projectProgress) : null;
  const riskCfg = risk ? riskConfig[risk.level] : null;

  return (
    <div className="panel overflow-hidden">
      {/* Main hero section */}
      <div className="px-5 md:px-6 py-5 md:py-6">
        <div className="flex flex-col md:flex-row md:items-start gap-5">
          {/* Left: Title + primary metric */}
          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Wallet className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-[16px] font-bold text-foreground leading-tight">Financeiro da Obra</h2>
                <p className="text-[11px] text-muted-foreground">
                  {hasInstallments ? `${installments.length} parcelas · ${paidCount} pagas` : 'Nenhuma parcela cadastrada'}
                </p>
              </div>
              {/* Risk badge */}
              {risk && riskCfg && (
                <Badge
                  variant="outline"
                  className={`ml-auto md:ml-2 text-[10px] gap-1 cursor-pointer transition-colors ${riskCfg.color} ${riskCfg.bg} ${riskCfg.border}`}
                  onClick={() => setRiskOpen(!riskOpen)}
                >
                  {riskCfg.icon} Risco {riskCfg.label}
                  <ChevronDown className={`h-3 w-3 transition-transform ${riskOpen ? 'rotate-180' : ''}`} />
                </Badge>
              )}
            </div>

            {/* Primary metric: received vs contract */}
            {hasInstallments && (
              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl md:text-3xl font-bold tabular-nums text-foreground tracking-tight">
                    {formatCurrency(totalReceived)}
                  </span>
                  <span className="text-[13px] text-muted-foreground">
                    / {formatCurrency(totalContract)}
                  </span>
                  <span className="text-[12px] font-semibold text-primary ml-1">
                    {receivedPct}%
                  </span>
                </div>
                <Progress value={receivedPct} className="h-2.5 bg-muted/60" />
              </div>
            )}

            {/* Metric chips */}
            {hasInstallments && (
              <div className="flex flex-wrap gap-2">
                {overdueCount > 0 && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200/60 dark:border-red-800/40">
                    <AlertTriangle className="h-3 w-3 text-red-600 dark:text-red-400" />
                    <span className="text-[11px] font-semibold text-red-700 dark:text-red-400">
                      {overdueCount} vencida{overdueCount > 1 ? 's' : ''}
                    </span>
                  </div>
                )}

                {nextDue && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted/50 border border-border/60">
                    <CalendarClock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Próx.: {format(parseISO(nextDue.due_date), "dd MMM", { locale: ptBR })} · {formatCurrency(Number(nextDue.amount))}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted/50 border border-border/60">
                  <PieChart className="h-3 w-3 text-muted-foreground" />
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Orçamento: {budgetPct}% coberto
                  </span>
                </div>

                {pendingInstallments.length > 0 && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted/50 border border-border/60">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {pendingInstallments.length} pendente{pendingInstallments.length > 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: CTAs */}
          <div className="flex gap-2 shrink-0">
            <Button size="sm" className="h-9 text-[12px] gap-1.5 rounded-[12px]" onClick={onAddClick}>
              <Plus className="h-3.5 w-3.5" /> Nova Parcela
            </Button>
            <Button size="sm" variant="outline" className="h-9 text-[12px] gap-1.5 rounded-[12px]" onClick={onImportClick}>
              <Upload className="h-3.5 w-3.5" /> Importar
            </Button>
          </div>
        </div>
      </div>

      {/* Operational blocking alerts */}
      {(blocksProduction || blocksDelivery) && (
        <div className="px-5 md:px-6 pb-4 flex flex-wrap gap-2">
          {blocksProduction && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50">
              <Ban className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                Produção bloqueada — parcela pendente com regra ativa
              </span>
            </div>
          )}
          {blocksDelivery && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50">
              <Ban className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
              <span className="text-[11px] font-semibold text-red-700 dark:text-red-400">
                Entrega bloqueada — parcela final pendente
              </span>
            </div>
          )}
        </div>
      )}

      {/* Risk factors collapsible */}
      {risk && risk.factors.length > 0 && riskOpen && (
        <div className="border-t border-border px-5 md:px-6 py-3 bg-muted/20">
          <div className="space-y-2">
            {risk.factors.map((f, i) => (
              <div key={i} className="flex items-start gap-3">
                <TrendingDown className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium text-foreground">{f.label}</p>
                  <p className="text-[11px] text-muted-foreground">{f.detail}</p>
                </div>
                <span className="text-[10px] font-mono tabular-nums text-muted-foreground shrink-0">+{f.points}pts</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
