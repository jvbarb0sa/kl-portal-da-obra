import { describe, it, expect, beforeEach } from 'vitest';
import {
  hydrateTeamMembers, getTeamMembers, getTeamMember,
  addTeamMember, updateTeamMember, deleteTeamMember,
} from '@/stores/teamStore';
import type { TeamMember } from '@/types';

const mockMember: TeamMember = {
  id: 't1', name: 'Carlos', role: 'Engenheiro', email: 'carlos@kl.com',
};

describe('teamStore', () => {
  beforeEach(() => {
    hydrateTeamMembers([]);
  });

  it('hydrates team members', () => {
    hydrateTeamMembers([mockMember]);
    expect(getTeamMembers()).toHaveLength(1);
  });

  it('adds a member', () => {
    const result = addTeamMember({ name: 'Ana', role: 'Arquiteta', email: 'ana@kl.com' });
    expect(result.id).toBeDefined();
    expect(getTeamMembers()).toHaveLength(1);
  });

  it('updates a member', () => {
    hydrateTeamMembers([mockMember]);
    updateTeamMember('t1', { role: 'Gerente' });
    expect(getTeamMember('t1')?.role).toBe('Gerente');
  });

  it('deletes a member', () => {
    hydrateTeamMembers([mockMember]);
    deleteTeamMember('t1');
    expect(getTeamMembers()).toHaveLength(0);
  });

  it('handles rapid add/delete cycles', () => {
    for (let i = 0; i < 50; i++) {
      const m = addTeamMember({ name: `M${i}`, role: 'Dev', email: `m${i}@kl.com` });
      if (i % 2 === 0) deleteTeamMember(m.id);
    }
    expect(getTeamMembers()).toHaveLength(25);
  });
});
