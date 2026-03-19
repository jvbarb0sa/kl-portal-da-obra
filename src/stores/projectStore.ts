import { useSyncExternalStore } from 'react';
import {
  calls as mockCalls,
  comments as mockComments,
  documents as mockDocuments,
  costs as mockCosts,
} from '@/data/mock';
import type { Project, Call, Comment, ProjectDocument, Stage, Cost } from '@/types';

// Mutable state
let projects: Project[] = [];
let stages: Stage[] = [];
let calls: Call[] = [...mockCalls];
let comments: Comment[] = [...mockComments];
let documents: ProjectDocument[] = [...mockDocuments];
let listeners: Set<() => void> = new Set();
let version = 0;

function emit() {
  version++;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function getSnapshot() {
  return version;
}

// Hydration from DB
export function hydrateProjects(data: Project[]) {
  projects = [...data];
  emit();
}

export function hydrateStages(data: Stage[]) {
  stages = [...data];
  emit();
}

// Hook — call to subscribe to changes
export function useProjectStore() {
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { projects, calls, comments, documents };
}

// Getters (always current)
export function getStoreProjects() { return projects; }
export function getStoreCalls() { return calls; }
export function getStoreComments() { return comments; }
export function getStoreDocuments() { return documents; }
export function getStoreStages() { return stages; }

// Stage helpers (previously in mock.ts)
export function getProjectStages(projectId: string) {
  return stages.filter(s => s.projectId === projectId).sort((a, b) => a.order - b.order);
}

export function getProjectProgress(projectId: string) {
  const projectStages = getProjectStages(projectId);
  if (!projectStages.length) return 0;
  return Math.round(projectStages.reduce((sum, s) => sum + s.progress, 0) / projectStages.length);
}

// Mutations
export function updateProject(id: string, data: Partial<Omit<Project, 'id'>>) {
  projects = projects.map((p) => (p.id === id ? { ...p, ...data } : p));
  emit();
}

export function deleteProject(id: string) {
  projects = projects.filter((p) => p.id !== id);
  emit();
}

export function addProject(data: {
  name: string;
  clientId: string;
  description: string;
  address: string;
  startDate: string;
  deadline: string;
  budget: number;
  status: Project['status'];
}) {
  const id = `p${Date.now()}`;
  const stageId = `s${Date.now()}`;
  const newProject: Project = {
    id,
    name: data.name,
    clientId: data.clientId,
    status: data.status,
    currentStageId: stageId,
    startDate: data.startDate,
    deadline: data.deadline,
    budget: data.budget,
    spent: 0,
    description: data.description,
    address: data.address,
  };
  const newStage: Stage = {
    id: stageId,
    projectId: id,
    name: 'Planejamento',
    order: 1,
    status: 'in_progress',
    leaderId: 't1',
    memberIds: [],
    startDate: data.startDate,
    endDate: data.deadline,
    progress: 0,
  };
  stages = [...stages, newStage];
  projects = [newProject, ...projects];
  emit();
  return newProject;
}

export function addCall(data: {
  projectId: string;
  title: string;
  date: string;
  notes?: string;
}) {
  const newCall: Call = {
    id: `call${Date.now()}`,
    projectId: data.projectId,
    title: data.title,
    date: data.date,
    status: 'scheduled',
    attendees: ['c1', 't1'],
    notes: data.notes,
  };
  calls = [newCall, ...calls];
  emit();
  return newCall;
}

export function addComment(data: {
  updateId: string;
  content: string;
  authorName?: string;
}) {
  const newComment: Comment = {
    id: `cm${Date.now()}`,
    updateId: data.updateId,
    content: data.content,
    authorId: 'c1',
    authorName: data.authorName || 'Ricardo Almeida',
    createdAt: new Date().toISOString(),
  };
  comments = [...comments, newComment];
  emit();
  return newComment;
}

export function addStage(data: {
  projectId: string;
  name: string;
  leaderId: string;
  startDate: string;
  endDate: string;
}) {
  const existing = stages.filter(s => s.projectId === data.projectId);
  const order = existing.length + 1;
  const newStage: Stage = {
    id: `s${Date.now()}`,
    projectId: data.projectId,
    name: data.name,
    order,
    status: 'pending',
    leaderId: data.leaderId,
    memberIds: [],
    startDate: data.startDate,
    endDate: data.endDate,
    progress: 0,
  };
  stages = [...stages, newStage];
  emit();
  return newStage;
}

export function addCost(data: {
  projectId: string;
  description: string;
  amount: number;
  category: Cost['category'];
  date: string;
  status: Cost['status'];
  vendor?: string;
  stageId?: string;
}) {
  const newCost: Cost = {
    id: `cost${Date.now()}`,
    projectId: data.projectId,
    description: data.description,
    amount: data.amount,
    category: data.category,
    date: data.date,
    status: data.status,
    vendor: data.vendor,
    stageId: data.stageId,
  };
  mockCosts.push(newCost);
  emit();
  return newCost;
}

export function addDocument(data: {
  projectId: string;
  name: string;
  type: ProjectDocument['type'];
  file: File;
}) {
  const url = URL.createObjectURL(data.file);
  const size = data.file.size < 1024 * 1024
    ? `${(data.file.size / 1024).toFixed(0)} KB`
    : `${(data.file.size / (1024 * 1024)).toFixed(1)} MB`;
  const newDoc: ProjectDocument = {
    id: `d${Date.now()}`,
    projectId: data.projectId,
    name: data.name,
    type: data.type,
    url,
    size,
    uploadedAt: new Date().toISOString().slice(0, 10),
    uploadedBy: 'c1',
  };
  documents = [newDoc, ...documents];
  emit();
  return newDoc;
}
