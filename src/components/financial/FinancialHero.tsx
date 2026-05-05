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

const riskConfig: Record<RiskLevel, { label: string; color: string; icon: React.ReactNode }> = {
  low: { label: 'Baixo', color: 'text-[hsl(var(--status-success))]', icon: <Shield className="h-3.5 w-3.5" /> },
  medium: { label: 'Médio', color: 'text-[hsl(var(--status-warning))]', icon: <AlertTriangle className="h-3.5 w-3.5" /> },
  high: { label: 'Alto', color: 'text-[hsl(var(--status-risk))]', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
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
              <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <h2 className="text-sm font-semibold text-foreground leading-tight">Financeiro da obra</h2>
                <p className="text-[11px] text-muted-foreground">
                  {hasInstallments ? `${installments.length} parcelas · ${paidCount} pagas` : 'Nenhuma parcela cadastrada'}
                </p>
              </div>
              {/* Risk badge */}
              {risk && riskCfg && (
                <button
                  className={`ml-auto md:ml-2 inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-[6px] border border-border hover:bg-secondary transition-colors ${riskCfg.color}`}
                  onClick={() => setRiskOpen(!riskOpen)}
                >
                  {riskCfg.icon} Risco {riskCfg.label}
                  <ChevronDown className={`h-3 w-3 transition-transform ${riskOpen ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>

            {/* Primary metric: received vs contract */}
            {hasInstallments && (
              <div className="space-y-2">
                <div className="flex items-baseline gap-2 font-mono-data">
                  <span className="text-2xl font-semibold tabular-nums text-foreground tracking-tight">
                    {formatCurrency(totalReceived)}
                  </span>
                  <span className="text-[13px] text-muted-foreground">
                    / {formatCurrency(totalContract)} · {receivedPct}%
                  </span>
                </div>
                <Progress value={receivedPct} className="h-1.5 bg-muted/60" />
              </div>
            )}

            {/* Metric chips */}
            {hasInstallments && (
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-mono-data text-muted-foreground">
                {overdueCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-[hsl(var(--status-risk))]">
                    <AlertTriangle className="h-3 w-3" />
                    {overdueCount} vencida{overdueCount > 1 ? 's' : ''}
                  </span>
                )}
                {nextDue && (
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3 w-3" />
                    Próx. {format(parseISO(nextDue.due_date), "dd MMM", { locale: ptBR })} · {formatCurrency(Number(nextDue.amount))}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <PieChart className="h-3 w-3" />
                  Orçamento {budgetPct}% coberto
                </span>
                {pendingInstallments.length > 0 && (
                  <span>{pendingInstallments.length} pendente{pendingInstallments.length > 1 ? 's' : ''}</span>
                )}
              </div>
            )}
          </div>

          {/* Right: CTAs */}
          <div className="flex gap-2 shrink-0">
            <Button size="sm" className="h-9 text-[12px] gap-1.5" onClick={onAddClick}>
              <Plus className="h-3.5 w-3.5" /> Nova Parcela
            </Button>
            <Button size="sm" variant="outline" className="h-9 text-[12px] gap-1.5" onClick={onImportClick}>
              <Upload className="h-3.5 w-3.5" /> Importar
            </Button>
          </div>
        </div>
      </div>

      {/* Operational blocking alerts */}
      {(blocksProduction || blocksDelivery) && (
        <div className="px-5 md:px-6 pb-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium border-t border-border pt-3">
          {blocksProduction && (
            <span className="inline-flex items-center gap-1.5 text-[hsl(var(--status-warning))]">
              <Ban className="h-3 w-3" /> Produção bloqueada — parcela pendente com regra ativa
            </span>
          )}
          {blocksDelivery && (
            <span className="inline-flex items-center gap-1.5 text-[hsl(var(--status-risk))]">
              <Ban className="h-3 w-3" /> Entrega bloqueada — parcela final pendente
            </span>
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
