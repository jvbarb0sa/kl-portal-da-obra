import type { TimelineEntry } from '@/types';
import {
  getStoreStages, getStoreUpdates, getStoreDocuments,
  getStoreCalls, getStoreCosts, getStoreComments, getStorePayments,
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
  const costTotal = getStoreCosts().filter(c => c.projectId === projectId).reduce((sum, c) => sum + c.amount, 0);
  const payTotal = getStorePayments().filter(p => p.projectId === projectId).reduce((sum, p) => sum + p.amount, 0);
  return costTotal + payTotal;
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
      content: `Arquivo ${d.type} adicionado ao projeto.`, createdAt: normalizeDateToISO(d.uploadedAt, 10),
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
    // Stage started entry
    if (s.status === 'in_progress' || s.status === 'completed') {
      entries.push({
        id: `tl-ss-${s.id}`, projectId, type: 'stage_change', title: `Etapa iniciada: ${s.name}`,
        content: `Etapa "${s.name}" foi iniciada.`, createdAt: normalizeDateToISO(s.startDate, 9),
        authorId: s.leaderId, isClientVisible: true,
        metadata: { stageId: s.id, stageName: s.name },
      });
    }

    // Stage completed entry
    if (s.status === 'completed') {
      entries.push({
        id: `tl-s-${s.id}`, projectId, type: 'stage_change', title: `Etapa concluída: ${s.name}`,
        content: `Etapa "${s.name}" finalizada com 100% de progresso.`, createdAt: normalizeDateToISO(s.endDate, 18),
        authorId: s.leaderId, isClientVisible: true,
        metadata: { stageId: s.id, stageName: s.name },
      });
    }

    // Checklist item entries
    if (s.checklist) {
      for (const item of s.checklist) {
        if (item.completed) {
          entries.push({
            id: `tl-cl-${item.id}`, projectId, type: 'checklist',
            title: `Checklist concluído: ${item.label}`,
            content: `Item "${item.label}" da etapa "${s.name}" foi marcado como concluído.`,
            createdAt: item.completedAt || normalizeDateToISO(s.startDate, 12),
            authorId: s.leaderId, isClientVisible: true,
            metadata: { stageId: s.id, checklistLabel: item.label, stageName: s.name },
          });
        }
      }
    }
  }

  return entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
