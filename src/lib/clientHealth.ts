import type { Project } from '@/types';
import { getProjectStages, getProjectUpdates } from '@/stores/projectStore';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import type { ClientHealthSignals } from '@/hooks/useClientHealthSignals';

export type HealthTone = 'critical' | 'warning' | 'neutral' | 'healthy' | 'idle';

export interface HealthBreakdownItem {
  key: string;
  label: string;
  /** 0-100 — higher is better for this dimension */
  value: number;
  /** Weight applied to compute the final composite score */
  weight: number;
  /** Short human-readable explanation */
  detail: string;
}

export interface ClientHealth {
  /** Composite 0-100 (higher = healthier). null = no projects */
  score: number | null;
  tone: HealthTone;
  label: string;
  breakdown: HealthBreakdownItem[];
  topRisks: string[];
}

/**
 * Calculate a 0-100 Health Score for a client by combining 5 weighted signals.
 * Designed to be cheap (sync, store-driven) so it can run on every row of the listing.
 *
 * Signals (each normalized to 0-100, higher = healthier):
 *  1. Physical progress avg vs expected pace        (weight 25)
 *  2. Pending approvals freshness                   (weight 15)
 *  3. Physical × financial gap                      (weight 20)
 *  4. Overdue installments share                    (weight 25)
 *  5. Recency of client-visible updates             (weight 15)
 */
export function calculateClientHealth(
  clientId: string,
  projects: Project[],
  signals?: ClientHealthSignals
): ClientHealth {
  const clientProjects = projects.filter(p => p.clientId === clientId);
  const activeProjects = clientProjects.filter(p => !['completed', 'lost'].includes(p.status));

  if (clientProjects.length === 0) {
    return {
      score: null,
      tone: 'idle',
      label: 'Sem projeto',
      breakdown: [],
      topRisks: [],
    };
  }

  const now = Date.now();
  const breakdown: HealthBreakdownItem[] = [];
  const risks: string[] = [];

  // ── 1) Pace: avg progress vs expected (based on elapsed time between start/deadline)
  let paceScore = 100;
  if (activeProjects.length > 0) {
    const deltas = activeProjects.map(p => {
      const start = new Date(p.startDate).getTime();
      const end = new Date(p.deadline).getTime();
      if (!(end > start)) return 0;
      const elapsed = (now - start) / (end - start);
      const expected = Math.max(0, Math.min(100, elapsed * 100));
      const actual = getProjectProgressWithChecklist(p.id);
      return actual - expected; // negative = behind
    });
    const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    // Map delta [-30, +10] → score [0, 100]; clamp
    paceScore = Math.max(0, Math.min(100, ((avgDelta + 30) / 40) * 100));
    if (avgDelta < -10) risks.push(`${Math.abs(Math.round(avgDelta))}% atrás do cronograma`);
  }
  breakdown.push({
    key: 'pace',
    label: 'Ritmo vs cronograma',
    value: Math.round(paceScore),
    weight: 25,
    detail: activeProjects.length > 0 ? `${activeProjects.length} obra${activeProjects.length > 1 ? 's' : ''} ativa${activeProjects.length > 1 ? 's' : ''}` : 'Sem obras ativas',
  });

  // ── 2) Pending approvals freshness
  let approvalsScore = 100;
  let totalPending = 0;
  let oldestApproval = 0;
  if (signals) {
    for (const p of activeProjects) {
      const sig = signals.pendingApprovalsByProject[p.id];
      if (sig) {
        totalPending += sig.total;
        oldestApproval = Math.max(oldestApproval, sig.oldestDays);
      }
    }
    // Penalize: each pending = -8, each day of oldest = -3 (capped)
    approvalsScore = Math.max(0, 100 - totalPending * 8 - Math.min(oldestApproval, 14) * 3);
    if (oldestApproval > 7) risks.push(`Aprovação parada há ${oldestApproval}d`);
    else if (totalPending > 2) risks.push(`${totalPending} aprovações pendentes`);
  }
  breakdown.push({
    key: 'approvals',
    label: 'Aprovações pendentes',
    value: Math.round(approvalsScore),
    weight: 15,
    detail: totalPending === 0 ? 'Nenhuma pendente' : `${totalPending} aberta${totalPending > 1 ? 's' : ''}${oldestApproval > 0 ? ` · mais antiga ${oldestApproval}d` : ''}`,
  });

  // ── 3) Physical × financial gap
  let gapScore = 100;
  if (activeProjects.length > 0) {
    const gaps = activeProjects.map(p => {
      const physical = getProjectProgressWithChecklist(p.id);
      const financial = p.budget > 0 ? Math.min(100, (p.spent / p.budget) * 100) : 0;
      return Math.abs(physical - financial);
    });
    const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    // Map gap [0, 40] → score [100, 0]
    gapScore = Math.max(0, Math.min(100, 100 - (avgGap / 40) * 100));
    if (avgGap > 25) risks.push(`Desalinhamento físico-financeiro de ${Math.round(avgGap)}pp`);
  }
  breakdown.push({
    key: 'gap',
    label: 'Físico × financeiro',
    value: Math.round(gapScore),
    weight: 20,
    detail: activeProjects.length > 0 ? `Média entre ${activeProjects.length} obra${activeProjects.length > 1 ? 's' : ''}` : 'Sem obras ativas',
  });

  // ── 4) Overdue installments share
  let installmentsScore = 100;
  let overdueCount = 0;
  let overdueAmount = 0;
  if (signals) {
    let totalAmount = 0;
    for (const p of clientProjects) {
      const sig = signals.installmentsByProject[p.id];
      if (sig) {
        overdueCount += sig.overdueCount;
        overdueAmount += sig.overdueAmount;
        totalAmount += sig.totalAmount;
      }
    }
    if (totalAmount > 0 && overdueAmount > 0) {
      const share = overdueAmount / totalAmount;
      // Map share [0, 0.3] → score [100, 0]
      installmentsScore = Math.max(0, Math.min(100, 100 - (share / 0.3) * 100));
      risks.push(`${overdueCount} parcela${overdueCount > 1 ? 's' : ''} vencida${overdueCount > 1 ? 's' : ''}`);
    } else if (overdueCount > 0) {
      installmentsScore = 60;
      risks.push(`${overdueCount} parcela${overdueCount > 1 ? 's' : ''} vencida${overdueCount > 1 ? 's' : ''}`);
    }
  }
  breakdown.push({
    key: 'installments',
    label: 'Parcelas em dia',
    value: Math.round(installmentsScore),
    weight: 25,
    detail: overdueCount === 0 ? 'Tudo em dia' : `${overdueCount} vencida${overdueCount > 1 ? 's' : ''} · R$ ${Math.round(overdueAmount).toLocaleString('pt-BR')}`,
  });

  // ── 5) Recency of client-visible updates
  let recencyScore = 100;
  let lastUpdateDays: number | null = null;
  if (activeProjects.length > 0) {
    let latest = 0;
    for (const p of activeProjects) {
      const ups = getProjectUpdates(p.id).filter(u => u.isClientVisible);
      if (ups[0]) latest = Math.max(latest, new Date(ups[0].createdAt).getTime());
    }
    if (latest === 0) {
      recencyScore = 30;
      risks.push('Nunca houve atualização visível');
    } else {
      lastUpdateDays = Math.floor((now - latest) / 86_400_000);
      // Map days [0, 21] → score [100, 0]
      recencyScore = Math.max(0, Math.min(100, 100 - (lastUpdateDays / 21) * 100));
      if (lastUpdateDays > 14) risks.push(`Sem novidades há ${lastUpdateDays}d`);
    }
  }
  breakdown.push({
    key: 'recency',
    label: 'Última interação',
    value: Math.round(recencyScore),
    weight: 15,
    detail: lastUpdateDays === null ? 'Sem obras ativas' : lastUpdateDays === 0 ? 'Atualizado hoje' : `${lastUpdateDays} dia${lastUpdateDays > 1 ? 's' : ''} atrás`,
  });

  // ── Composite weighted average
  const totalWeight = breakdown.reduce((a, b) => a + b.weight, 0);
  const weightedSum = breakdown.reduce((a, b) => a + b.value * b.weight, 0);
  const score = Math.round(weightedSum / totalWeight);

  let tone: HealthTone;
  let label: string;
  if (score >= 80) { tone = 'healthy'; label = 'Saudável'; }
  else if (score >= 60) { tone = 'neutral'; label = 'Estável'; }
  else if (score >= 40) { tone = 'warning'; label = 'Atenção'; }
  else { tone = 'critical'; label = 'Crítico'; }

  return { score, tone, label, breakdown, topRisks: risks.slice(0, 3) };
}