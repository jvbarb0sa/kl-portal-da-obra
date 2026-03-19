import { useSyncExternalStore } from 'react';
import { getProjectStages, getStoreStages, updateStageStatus } from '@/stores/projectStore';
import type { Stage } from '@/types';

// Module-level state
let checklistOverrides: Record<string, boolean> = {};
let listeners: Set<() => void> = new Set();

function emitChange() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return checklistOverrides;
}

// Public API
export function toggleChecklistItem(itemId: string, defaultValue: boolean, stage?: Stage) {
  const current = itemId in checklistOverrides ? checklistOverrides[itemId] : defaultValue;
  checklistOverrides = { ...checklistOverrides, [itemId]: !current };
  emitChange();

  // Auto-update stage status based on checklist progress
  if (stage) {
    const progress = getStageProgressWithChecklist(stage);
    if (progress === 100 && stage.status !== 'completed') {
      updateStageStatus(stage.id, 'completed');
    } else if (progress < 100 && stage.status === 'completed') {
      updateStageStatus(stage.id, 'in_progress');
    }
  }
}

export function getChecklistItemState(itemId: string, defaultValue: boolean): boolean {
  return itemId in checklistOverrides ? checklistOverrides[itemId] : defaultValue;
}

export function useChecklistStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

// Progress recalculation
export function getStageProgressWithChecklist(stage: Stage): number {
  if (!stage.checklist || stage.checklist.length === 0) {
    return stage.progress;
  }
  const completed = stage.checklist.filter(
    (item) => getChecklistItemState(item.id, item.completed)
  ).length;
  return Math.round((completed / stage.checklist.length) * 100);
}

export function getProjectProgressWithChecklist(projectId: string): number {
  const projectStages = getProjectStages(projectId);
  if (!projectStages.length) return 0;
  return Math.round(
    projectStages.reduce((sum, s) => sum + getStageProgressWithChecklist(s), 0) / projectStages.length
  );
}
