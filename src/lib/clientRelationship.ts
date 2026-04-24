import type { Project } from '@/types';

export interface RelationshipSignal {
  id: string;
  projectId: string;
  createdAt: string;
  title: string;
  kind: 'update' | 'document' | 'call' | 'approval';
  status?: string;
}

export interface ClientRelationshipPulse {
  clientId: string;
  lastTouchAt: string | null;
  lastTouchLabel: string;
  pendingApprovals: number;
  upcomingCalls: number;
  staleDays: number | null;
  nextAction: 'approve' | 'call' | 'update' | 'open_project';
  nextActionLabel: string;
  priority: 'critical' | 'warning' | 'normal';
  recentSignals: RelationshipSignal[];
  timelineSignals: RelationshipSignal[];
}

interface RelationshipInputs {
  updates: RelationshipSignal[];
  documents: RelationshipSignal[];
  calls: RelationshipSignal[];
  approvals: RelationshipSignal[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

function daysSince(date: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / DAY_MS));
}

function formatRelativeDays(date: string | null) {
  if (!date) return 'Sem interação registrada';
  const days = daysSince(date);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Ontem';
  return `${days} dias atrás`;
}

export function calculateClientRelationshipPulse(clientId: string, projects: Project[], inputs?: RelationshipInputs): ClientRelationshipPulse {
  const clientProjectIds = new Set(projects.filter((project) => project.clientId === clientId).map((project) => project.id));
  const allSignals = [
    ...(inputs?.updates || []),
    ...(inputs?.documents || []),
    ...(inputs?.calls || []),
    ...(inputs?.approvals || []),
  ].filter((signal) => clientProjectIds.has(signal.projectId));

  const now = Date.now();
  const pendingApprovals = (inputs?.approvals || []).filter((signal) => clientProjectIds.has(signal.projectId) && signal.status === 'pending').length;
  const upcomingCalls = (inputs?.calls || []).filter((signal) => clientProjectIds.has(signal.projectId) && new Date(signal.createdAt).getTime() >= now).length;
  const timelineSignals = [...allSignals].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 12);
  const recentSignals = timelineSignals.slice(0, 3);
  const lastTouchAt = timelineSignals[0]?.createdAt || null;
  const staleDays = lastTouchAt ? daysSince(lastTouchAt) : null;

  let nextAction: ClientRelationshipPulse['nextAction'] = 'open_project';
  let nextActionLabel = 'Abrir obra principal';
  if (pendingApprovals > 0) {
    nextAction = 'approve';
    nextActionLabel = `${pendingApprovals} aprovação${pendingApprovals > 1 ? 'ões' : ''} pendente${pendingApprovals > 1 ? 's' : ''}`;
  } else if (upcomingCalls === 0) {
    nextAction = 'call';
    nextActionLabel = 'Agendar próximo contato';
  } else if (!lastTouchAt || (staleDays ?? 0) >= 10) {
    nextAction = 'update';
    nextActionLabel = 'Publicar atualização';
  }

  const priority: ClientRelationshipPulse['priority'] = pendingApprovals > 0 || !lastTouchAt || (staleDays ?? 0) >= 21
    ? 'critical'
    : (staleDays ?? 0) >= 10 || upcomingCalls === 0
      ? 'warning'
      : 'normal';

  return {
    clientId,
    lastTouchAt,
    lastTouchLabel: formatRelativeDays(lastTouchAt),
    pendingApprovals,
    upcomingCalls,
    staleDays,
    nextAction,
    nextActionLabel,
    priority,
    recentSignals,
    timelineSignals,
  };
}