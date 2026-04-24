import type { Installment, Payment } from '@/hooks/useProjectFinancial';
import type { Client, Project } from '@/types';

export interface ClientRevenueMetrics {
  clientId: string;
  company: string;
  projectCount: number;
  activeProjectCount: number;
  contractValue: number;
  received: number;
  pending: number;
  overdueAmount: number;
  overdueCount: number;
  avgTicket: number;
  projectedValue: number;
  receivedPct: number;
  delinquencyPct: number;
  ltv: number;
}

interface FinancialSignals {
  installments: Installment[];
  payments: Payment[];
}

export function calculateClientRevenueMetrics(client: Client, projects: Project[], signals?: FinancialSignals): ClientRevenueMetrics {
  const clientProjects = projects.filter((project) => project.clientId === client.id);
  const projectIds = new Set(clientProjects.map((project) => project.id));
  const installments = (signals?.installments || []).filter((installment) => projectIds.has(installment.project_id));
  const payments = (signals?.payments || []).filter((payment) => projectIds.has(payment.project_id));

  const budgetTotal = clientProjects.reduce((sum, project) => sum + project.budget, 0);
  const installmentTotal = installments.reduce((sum, installment) => sum + Number(installment.amount), 0);
  const received = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const contractValue = installmentTotal > 0 ? installmentTotal : budgetTotal;
  const overdueInstallments = installments.filter((installment) => installment.status === 'overdue');
  const overdueAmount = overdueInstallments.reduce((sum, installment) => sum + Number(installment.amount), 0);
  const pending = Math.max(contractValue - received, 0);
  const activeProjectCount = clientProjects.filter((project) => ['active', 'risk', 'cooling'].includes(project.status)).length;
  const completedValue = clientProjects
    .filter((project) => project.status === 'completed')
    .reduce((sum, project) => sum + project.budget, 0);
  const activePipeline = clientProjects
    .filter((project) => ['active', 'risk', 'cooling'].includes(project.status))
    .reduce((sum, project) => sum + project.budget, 0);
  const projectedValue = received + pending + activePipeline;

  return {
    clientId: client.id,
    company: client.company,
    projectCount: clientProjects.length,
    activeProjectCount,
    contractValue,
    received,
    pending,
    overdueAmount,
    overdueCount: overdueInstallments.length,
    avgTicket: clientProjects.length > 0 ? contractValue / clientProjects.length : 0,
    projectedValue,
    receivedPct: contractValue > 0 ? Math.round((received / contractValue) * 100) : 0,
    delinquencyPct: contractValue > 0 ? Math.round((overdueAmount / contractValue) * 100) : 0,
    ltv: completedValue + received + pending,
  };
}
