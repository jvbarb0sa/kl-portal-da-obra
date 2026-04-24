import type { ClientRevenueMetrics } from '@/lib/clientRevenue';
import type { ClientHealth } from '@/lib/clientHealth';
import type { ClientRelationshipPulse } from '@/lib/clientRelationship';

export type ClientSegment = 'A' | 'B' | 'C';

export interface ClientPortfolioSegment {
  segment: ClientSegment;
  score: number;
  label: string;
  playbook: string;
  reason: string;
}

export function calculateClientPortfolioSegment(
  revenue?: ClientRevenueMetrics,
  health?: ClientHealth,
  relationship?: ClientRelationshipPulse,
): ClientPortfolioSegment {
  const revenueScore = Math.min(40, Math.round(((revenue?.ltv || revenue?.contractValue || 0) / 500000) * 40));
  const healthScore = Math.round(((health?.score ?? 50) / 100) * 35);
  const relationshipScore = relationship?.priority === 'normal' ? 25 : relationship?.priority === 'warning' ? 14 : 6;
  const score = Math.max(0, Math.min(100, revenueScore + healthScore + relationshipScore));
  const hasRisk = (health?.score ?? 100) < 60 || relationship?.priority === 'critical' || (revenue?.overdueCount || 0) > 0;

  if (score >= 72 && !hasRisk) {
    return { segment: 'A', score, label: 'Estratégico', playbook: 'Retenção executiva + expansão', reason: 'Alta receita, boa saúde e relacionamento ativo.' };
  }

  if (score >= 45 || (revenue?.activeProjectCount || 0) > 0) {
    return { segment: 'B', score, label: 'Desenvolvimento', playbook: 'Cadência mensal + recuperação de sinais', reason: hasRisk ? 'Potencial relevante com sinais que exigem acompanhamento.' : 'Carteira ativa com potencial de crescimento.' };
  }

  return { segment: 'C', score, label: 'Manutenção', playbook: 'Automação + contato sob demanda', reason: 'Baixa atividade ou pouco valor operacional recente.' };
}