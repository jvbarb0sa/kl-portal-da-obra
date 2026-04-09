import { isPast, parseISO, differenceInDays } from 'date-fns';
import { formatCurrency } from '@/lib/utils';
import { AlertTriangle, Shield, ShieldAlert, TrendingDown } from 'lucide-react';
import type { Installment, Payment } from '@/hooks/useProjectFinancial';

interface Props {
  installments: Installment[];
  payments: Payment[];
  projectProgress: number; // 0-100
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

  // 1. Overdue installments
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

  // 2. Financial vs physical gap
  const physicalPct = projectProgress;
  const gap = physicalPct - receivedPct;
  if (gap > 20 && totalContract > 0) {
    const pts = Math.min(Math.round(gap * 0.8), 30);
    score += pts;
    factors.push({
      label: 'Gap físico > financeiro',
      detail: `Obra ${Math.round(physicalPct)}% vs recebido ${Math.round(receivedPct)}% (gap ${Math.round(gap)}pp)`,
      points: pts,
    });
  }

  // 3. Blocked value
  const blockedProdValue = installments
    .filter(i => i.blocks_production && getPaid(i.id) < Number(i.amount))
    .reduce((s, i) => s + (Number(i.amount) - getPaid(i.id)), 0);
  const blockedDelivValue = installments
    .filter(i => i.blocks_delivery && getPaid(i.id) < Number(i.amount))
    .reduce((s, i) => s + (Number(i.amount) - getPaid(i.id)), 0);

  if (blockedDelivValue > 0) {
    const pts = 25;
    score += pts;
    factors.push({
      label: 'Entrega bloqueada',
      detail: `${formatCurrency(blockedDelivValue)} pendente para liberar entrega`,
      points: pts,
    });
  } else if (blockedProdValue > 0) {
    const pts = 15;
    score += pts;
    factors.push({
      label: 'Produção bloqueada',
      detail: `${formatCurrency(blockedProdValue)} pendente para liberar produção`,
      points: pts,
    });
  }

  // 4. No rules configured at all
  if (installments.length > 0 && installments.every(i => !i.blocks_production && !i.blocks_delivery)) {
    score += 5;
    factors.push({
      label: 'Sem regras de bloqueio',
      detail: 'Nenhuma parcela com regra operacional configurada',
      points: 5,
    });
  }

  const level: RiskLevel = score >= 50 ? 'high' : score >= 20 ? 'medium' : 'low';
  return { score: Math.min(score, 100), level, factors };
}

const levelConfig: Record<RiskLevel, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  low: {
    label: 'Baixo',
    color: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    border: 'border-emerald-200 dark:border-emerald-800/50',
    icon: <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />,
  },
  medium: {
    label: 'Médio',
    color: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    border: 'border-amber-200 dark:border-amber-800/50',
    icon: <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />,
  },
  high: {
    label: 'Alto',
    color: 'text-red-700 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/30',
    border: 'border-red-200 dark:border-red-800/50',
    icon: <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400" />,
  },
};

export function RiskScoreCard({ installments, payments, projectProgress }: Props) {
  if (installments.length === 0) return null;

  const { score, level, factors } = computeRisk(installments, payments, projectProgress);
  const cfg = levelConfig[level];

  return (
    <div className={`panel overflow-hidden border ${cfg.border}`}>
      <div className={`px-5 py-4 ${cfg.bg} flex items-center gap-4`}>
        {cfg.icon}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-[14px] font-semibold text-foreground">Risco Operacional-Financeiro</h3>
            <span className={`text-[12px] font-bold ${cfg.color}`}>{cfg.label}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Score: {score}/100 - baseado em vencimentos, gap físico-financeiro e bloqueios
          </p>
        </div>
        {/* Score bar */}
        <div className="w-32 shrink-0">
          <div className="h-2 rounded-full bg-muted/60 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                level === 'high' ? 'bg-red-500' : level === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      </div>

      {factors.length > 0 && (
        <div className="px-5 py-3 divide-y divide-border/50">
          {factors.map((f, i) => (
            <div key={i} className="flex items-start gap-3 py-2 first:pt-0 last:pb-0">
              <TrendingDown className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-medium text-foreground">{f.label}</p>
                <p className="text-[11px] text-muted-foreground">{f.detail}</p>
              </div>
              <span className="text-[10px] font-mono tabular-nums text-muted-foreground shrink-0">+{f.points}pts</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
