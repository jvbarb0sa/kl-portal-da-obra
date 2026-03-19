import { useSyncExternalStore } from 'react';
import type { SystemUser, UserStatus, PortalRole, AccountType } from '@/types';

let users: SystemUser[] = [
  {
    id: 'u1', name: 'Ricardo Almeida', email: 'ricardo@almeida.com.br', role: 'Diretor',
    phone: '(11) 99812-3456', companyId: 'c1', projectIds: ['p1', 'p4'],
    portalRole: 'contato_principal', accountType: 'client',
    status: 'active', invitedAt: '2025-02-15', activatedAt: '2025-02-16', lastAccessAt: '2026-03-18', password: '123456',
  },
  {
    id: 'u2', name: 'Fernanda Costa', email: 'fernanda@costafilhos.com.br', role: 'Engenheira',
    phone: '(21) 98765-4321', companyId: 'c2', projectIds: ['p2'],
    portalRole: 'acompanhante', accountType: 'client',
    status: 'active', invitedAt: '2025-05-20', activatedAt: '2025-05-21', lastAccessAt: '2026-03-15', password: '123456',
  },
  {
    id: 'u3', name: 'Marcos Oliveira', email: 'marcos@oliveira.com.br', role: 'Gerente de Obras',
    companyId: 'c3', projectIds: ['p3'],
    portalRole: 'aprovador', accountType: 'client',
    status: 'invited', invitedAt: '2025-12-01',
  },
  {
    id: 'u4', name: 'Patrícia Santos', email: 'patricia@almeida.com.br', role: 'Coordenadora',
    companyId: 'c1', projectIds: ['p1'],
    portalRole: 'observador', accountType: 'client',
    status: 'suspended', invitedAt: '2025-01-10', activatedAt: '2025-01-11',
  },
  {
    id: 'u5', name: 'Gustavo Lima', email: 'gustavo@costafilhos.com.br', role: 'Analista',
    companyId: 'c2', projectIds: ['p2'],
    portalRole: 'acompanhante', accountType: 'client',
    status: 'invited', invitedAt: '2025-12-10',
  },
  {
    id: 'u6', name: 'Ana Beatriz Souza', email: 'ana@kl.com.br', role: 'Gerente de Projetos',
    companyId: 'c1', projectIds: ['p1', 'p2', 'p3'],
    portalRole: 'contato_principal', accountType: 'internal',
    status: 'active', invitedAt: '2025-01-01', activatedAt: '2025-01-02', lastAccessAt: '2026-03-18', password: '123456',
  },
];

let listeners = new Set<() => void>();
let version = 0;

function emit() { version++; listeners.forEach((l) => l()); }
function subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); }
function getSnapshot() { return version; }

export function useUserStore() {
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { users };
}

export function addUser(user: Omit<SystemUser, 'id' | 'status' | 'invitedAt'>) {
  const newUser: SystemUser = {
    ...user,
    id: 'u' + Date.now(),
    status: 'invited',
    invitedAt: new Date().toISOString().slice(0, 10),
  };
  users = [...users, newUser];
  emit();
  return newUser;
}

export function updateUser(id: string, data: Partial<Omit<SystemUser, 'id'>>) {
  users = users.map((u) => (u.id === id ? { ...u, ...data } : u));
  emit();
}

export function updateUserStatus(id: string, status: UserStatus) {
  users = users.map((u) => (u.id === id ? { ...u, status } : u));
  emit();
}

export function deleteUser(id: string) {
  users = users.filter((u) => u.id !== id);
  emit();
}

export function findUserByToken(token: string) {
  return users.find((u) => u.id === token) || null;
}

export function activateUserByToken(token: string, data: { name: string; role: string; password: string }) {
  const user = users.find((u) => u.id === token);
  if (!user || user.status !== 'invited') return null;
  const updated = { ...user, ...data, status: 'active' as const, activatedAt: new Date().toISOString().slice(0, 10), password: data.password };
  users = users.map((u) => (u.id === token ? updated : u));
  emit();
  return updated;
}

export function authenticateUser(email: string, password: string) {
  const user = users.find((u) => u.email === email && u.password === password && u.status === 'active');
  return user || null;
}

export type LoginResult =
  | { ok: true; user: SystemUser }
  | { ok: false; reason: 'not_found' }
  | { ok: false; reason: 'wrong_portal'; correctPortal: 'client' | 'internal' }
  | { ok: false; reason: 'invited' }
  | { ok: false; reason: 'suspended' }
  | { ok: false; reason: 'revoked' }
  | { ok: false; reason: 'wrong_password' };

export function smartLogin(email: string, password: string, selectedPortal: 'client' | 'internal'): LoginResult {
  const user = users.find((u) => u.email === email);
  if (!user) return { ok: false, reason: 'not_found' };
  if (user.status === 'invited') return { ok: false, reason: 'invited' };
  if (user.status === 'suspended') return { ok: false, reason: 'suspended' };
  if (user.status === 'revoked') return { ok: false, reason: 'revoked' };
  if (user.accountType !== selectedPortal) return { ok: false, reason: 'wrong_portal', correctPortal: user.accountType };
  if (user.password !== password) return { ok: false, reason: 'wrong_password' };
  return { ok: true, user };
}
