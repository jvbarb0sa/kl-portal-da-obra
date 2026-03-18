import { useSyncExternalStore } from 'react';
import type { InvitedUser, UserStatus } from '@/types';

// Seed data
let users: InvitedUser[] = [
  {
    id: 'iu1', name: 'Ricardo Almeida', email: 'ricardo@almeida.com.br',
    company: 'Almeida Incorporações', companyId: 'c1',
    projectIds: ['p1', 'p4'], role: 'Diretor', status: 'active',
    invitedAt: '2025-02-15T10:00:00', activatedAt: '2025-02-16T08:30:00',
    lastAccessAt: '2026-03-17T14:20:00', inviteToken: 'tok-1',
  },
  {
    id: 'iu2', name: 'Fernanda Costa', email: 'fernanda@costafilhos.com.br',
    company: 'Costa & Filhos Ltda', companyId: 'c2',
    projectIds: ['p2'], role: 'Sócia-Administradora', status: 'active',
    invitedAt: '2025-06-01T09:00:00', activatedAt: '2025-06-02T11:00:00',
    lastAccessAt: '2026-03-10T09:45:00', inviteToken: 'tok-2',
  },
  {
    id: 'iu3', name: 'Marcos Oliveira', email: 'marcos@oliveira.com.br',
    company: 'Oliveira Empreendimentos', companyId: 'c3',
    projectIds: ['p3'], role: 'Gerente de Operações', status: 'invited',
    invitedAt: '2026-03-16T15:00:00', inviteToken: 'tok-3',
  },
];

let listeners = new Set<() => void>();
let version = 0;

function emit() { version++; listeners.forEach(l => l()); }
function subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); }
function getSnapshot() { return version; }

export function useUserStore() {
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { users };
}

export function getStoreUsers() { return users; }

export function getUserByToken(token: string) {
  return users.find(u => u.inviteToken === token);
}

export function getUserByEmail(email: string) {
  return users.find(u => u.email === email);
}

export function addUser(data: {
  name: string; email: string; company: string; companyId: string;
  projectIds: string[]; role: string;
}) {
  const user: InvitedUser = {
    id: `iu${Date.now()}`,
    ...data,
    status: 'invited',
    invitedAt: new Date().toISOString(),
    inviteToken: `tok-${Date.now()}`,
  };
  users = [user, ...users];
  emit();
  return user;
}

export function activateUser(id: string, data: { name: string; role: string; password: string }) {
  users = users.map(u => u.id === id ? {
    ...u, name: data.name, role: data.role, password: data.password,
    status: 'active' as const,
    activatedAt: new Date().toISOString(),
    lastAccessAt: new Date().toISOString(),
  } : u);
  emit();
}

export function updateUserStatus(id: string, status: UserStatus) {
  users = users.map(u => u.id === id ? { ...u, status } : u);
  emit();
}

export function updateUser(id: string, data: Partial<Omit<InvitedUser, 'id'>>) {
  users = users.map(u => u.id === id ? { ...u, ...data } : u);
  emit();
}

export function recordAccess(email: string) {
  users = users.map(u => u.email === email ? { ...u, lastAccessAt: new Date().toISOString() } : u);
  emit();
}
