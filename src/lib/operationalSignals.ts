import { differenceInDays } from 'date-fns';
import type { Project, Stage, Update } from '@/types';

export type SignalSeverity = 'critical' | 'attention';
export type SignalCategory =
  | 'projects'
  | 'approvals'
  | 'communication'
  | 'finance';

export interface OperationalSignal {
  id: string;
  severity: SignalSeverity;
  category: SignalCategory;
  title: string;
  impact: string;
  nextAction: string;
  href: string;
  detectedAt: Date;
  entityLabel?: string;
}

export interface ApprovalLite {
  id: string;
  title: string;
  project_id: string;
  created_at: string;
}

interface DetectInput {
  now: Date;
  projects: Project[];
  stagesByProject: Map<string, Stage[]>;
  updates: Update[];
  approvals: ApprovalLite[];
  unreadMessages: number;
}

const STALE_DAYS = 7;
const CRITICAL_STALE_DAYS = 14;
const APPROVAL_ATTENTION_DAYS = 3;
const APPROVAL_CRITICAL_DAYS = 7;

export function detectOperationalSignals(input: DetectInput): OperationalSignal[] {
  const { now, projects, stagesByProject, updates, approvals, unreadMessages } = input;
  const signals: OperationalSignal[] = [];

  const active = projects.filter(p => p.status === 'active' || p.status === 'risk');
  const projectById = new Map(projects.map(p => [p.id, p]));

  // Last update per project
  const lastUpdateAt = new Map<string, number>();
  updates.forEach(u => {
    const t = new Date(u.createdAt).getTime();
    const prev = lastUpdateAt.get(u.projectId) ?? 0;
    if (t > prev) lastUpdateAt.set(u.projectId, t);
  });

  // 1) Projetos sem atualização
  active.forEach(p => {
    const last = lastUpdateAt.get(p.id);
    const days = last ? differenceInDays(now, new Date(last)) : 999;
    if (days >= STALE_DAYS) {
      const isCritical = days >= CRITICAL_STALE_DAYS;
      signals.push({
        id: `stale-${p.id}`,
        severity: isCritical ? 'critical' : 'attention',
        category: 'projects',
        title: `${p.name} sem atualização há ${days >= 999 ? 'muito tempo' : `${days} dias`}`,
        impact: 'Cliente pode estar sem visibilidade do andamento.',
        nextAction: 'Publicar update ou registrar motivo da pausa',
        href: `/internal/projects/${p.id}`,
        detectedAt: now,
        entityLabel: p.name,
      });
    }
  });

  // 2) Prazo ultrapassado
  active.forEach(p => {
    const daysLeft = differenceInDays(new Date(p.deadline), now);
    if (daysLeft < 0) {
      signals.push({
        id: `overdue-${p.id}`,
        severity: 'critical',
        category: 'projects',
        title: `${p.name} com prazo ultrapassado`,
        impact: `${Math.abs(daysLeft)} dia${Math.abs(daysLeft) > 1 ? 's' : ''} de atraso na entrega.`,
        nextAction: 'Renegociar prazo ou acelerar etapa atual',
        href: `/internal/projects/${p.id}`,
        detectedAt: now,
        entityLabel: p.name,
      });
    }
  });

  // 3) Etapas bloqueadas
  active.forEach(p => {
    const stages = stagesByProject.get(p.id) ?? [];
    stages.filter(s => s.status === 'blocked').forEach(s => {
      signals.push({
        id: `blocked-${s.id}`,
        severity: 'critical',
        category: 'projects',
        title: `Etapa "${s.name}" bloqueada em ${p.name}`,
        impact: 'Cronograma travado até desbloqueio.',
        nextAction: 'Identificar dependência e desbloquear',
        href: `/internal/projects/${p.id}`,
        detectedAt: now,
        entityLabel: p.name,
      });
    });
  });

  // 4) Aprovações paradas
  approvals.forEach(a => {
    const days = differenceInDays(now, new Date(a.created_at));
    if (days < APPROVAL_ATTENTION_DAYS) return;
    const isCritical = days >= APPROVAL_CRITICAL_DAYS;
    const proj = projectById.get(a.project_id);
    signals.push({
      id: `approval-${a.id}`,
      severity: isCritical ? 'critical' : 'attention',
      category: 'approvals',
      title: `Aprovação "${a.title}" parada há ${days} dias`,
      impact: proj
        ? `Bloqueia decisão em ${proj.name}.`
        : 'Decisão do cliente pendente.',
      nextAction: 'Cobrar resposta do cliente',
      href: proj ? `/internal/projects/${proj.id}?tab=approvals` : '/internal/projects',
      detectedAt: now,
      entityLabel: proj?.name,
    });
  });

  // 5) Mensagens não lidas (agregado)
  if (unreadMessages > 0) {
    signals.push({
      id: 'unread-messages',
      severity: unreadMessages >= 10 ? 'critical' : 'attention',
      category: 'communication',
      title: `${unreadMessages} mensage${unreadMessages > 1 ? 'ns' : 'm'} sem leitura`,
      impact: 'Pode haver pedidos de ação ou menções aguardando resposta.',
      nextAction: 'Abrir conversas e responder ou criar tarefa',
      href: '/internal/chat',
      detectedAt: now,
    });
  }

  // Ordenar: critical primeiro, depois por categoria
  const sevOrder: Record<SignalSeverity, number> = { critical: 0, attention: 1 };
  const catOrder: Record<SignalCategory, number> = {
    projects: 0,
    approvals: 1,
    communication: 2,
    finance: 3,
  };
  return signals.sort((a, b) => {
    if (sevOrder[a.severity] !== sevOrder[b.severity]) {
      return sevOrder[a.severity] - sevOrder[b.severity];
    }
    return catOrder[a.category] - catOrder[b.category];
  });
}

export const CATEGORY_LABEL: Record<SignalCategory, string> = {
  projects: 'Projetos',
  approvals: 'Aprovações',
  communication: 'Comunicação',
  finance: 'Financeiro',
};