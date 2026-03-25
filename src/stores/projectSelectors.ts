import type { TimelineEntry } from '@/types';
import {
  getStoreStages, getStoreUpdates, getStoreDocuments,
  getStoreCalls, getStoreCosts, getStoreComments,
} from './projectStore';

/** Normalize a date-only string (YYYY-MM-DD) to an ISO timestamp with a fixed hour to avoid timezone quirks */
function normalizeDateToISO(dateStr: string, hour: number = 9): string {
  // If it already looks like an ISO timestamp, return as-is
  if (dateStr.includes('T')) return dateStr;
  return `${dateStr}T${String(hour).padStart(2, '0')}:00:00`;
}

export function getProjectStages(projectId: string) {
  return getStoreStages().filter(s => s.projectId === projectId).sort((a, b) => a.order - b.order);
}

export function getProjectProgress(projectId: string) {
  const projectStages = getProjectStages(projectId);
  if (!projectStages.length) return 0;
  return Math.round(projectStages.reduce((sum, s) => sum + s.progress, 0) / projectStages.length);
}

export function getProjectUpdates(projectId: string) {
  return getStoreUpdates().filter(u => u.projectId === projectId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getProjectDocuments(projectId: string) {
  return getStoreDocuments().filter(d => d.projectId === projectId);
}

export function getProjectCalls(projectId: string) {
  return getStoreCalls().filter(c => c.projectId === projectId);
}

export function getProjectCosts(projectId: string) {
  return getStoreCosts().filter(c => c.projectId === projectId);
}

export function getProjectSpent(projectId: string) {
  return getStoreCosts().filter(c => c.projectId === projectId).reduce((sum, c) => sum + c.amount, 0);
}

export function getUpdateComments(updateId: string) {
  return getStoreComments().filter(c => c.updateId === updateId);
}

export function getProjectTimeline(projectId: string): TimelineEntry[] {
  const entries: TimelineEntry[] = [];

  for (const u of getProjectUpdates(projectId)) {
    entries.push({
      id: `tl-u-${u.id}`, projectId, type: 'update', title: u.title, content: u.content,
      createdAt: u.createdAt, authorId: u.authorId, isClientVisible: u.isClientVisible,
      metadata: { updateId: u.id, stageId: u.stageId },
    });
  }

  for (const d of getProjectDocuments(projectId)) {
    entries.push({
      id: `tl-d-${d.id}`, projectId, type: 'document', title: `Documento enviado: ${d.name}`,
      content: `Arquivo ${d.type} adicionado ao projeto.`, createdAt: new Date(d.uploadedAt).toISOString(),
      authorId: d.uploadedBy, isClientVisible: true,
      metadata: { documentType: d.type, fileSize: d.size },
    });
  }

  for (const c of getProjectCalls(projectId)) {
    entries.push({
      id: `tl-c-${c.id}`, projectId, type: 'call', title: c.title,
      content: c.notes || 'Sem notas registradas.', createdAt: c.date,
      authorId: c.attendees[0] || 't1', isClientVisible: true,
      metadata: { callStatus: c.status, callDuration: c.duration, attendees: c.attendees },
    });
  }

  for (const s of getProjectStages(projectId)) {
    if (s.status === 'completed') {
      entries.push({
        id: `tl-s-${s.id}`, projectId, type: 'stage_change', title: `Etapa concluída: ${s.name}`,
        content: `Etapa "${s.name}" finalizada com 100% de progresso.`, createdAt: new Date(s.endDate).toISOString(),
        authorId: s.leaderId, isClientVisible: true,
        metadata: { stageId: s.id },
      });
    }
  }

  return entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
