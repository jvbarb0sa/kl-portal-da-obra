import { describe, it, expect, beforeEach } from 'vitest';
import {
  hydrateProjects, hydrateStages, hydrateCalls, hydrateComments,
  hydrateDocuments, hydrateUpdates, hydrateCosts,
  getStoreProjects, getStoreStages, getStoreCalls, getStoreComments,
  getStoreDocuments, getStoreUpdates, getStoreCosts,
  addProject, updateProject, deleteProject,
  addStage, updateStageStatus, addCall, addComment, addCost,
} from '@/stores/projectStore';
import type { Project, Stage, Call, Comment, Cost, Update } from '@/types';

const mockProject: Project = {
  id: 'p1', name: 'Projeto Alpha', clientId: 'c1', status: 'active',
  currentStageId: 's1', startDate: '2025-01-01', deadline: '2025-12-31',
  budget: 100000, spent: 0, description: 'Test project',
};

const mockStage: Stage = {
  id: 's1', projectId: 'p1', name: 'Planejamento', order: 1,
  status: 'in_progress', leaderId: 't1', memberIds: [],
  startDate: '2025-01-01', endDate: '2025-03-31', progress: 50,
};

const mockCost: Cost = {
  id: 'cost1', projectId: 'p1', description: 'Material', amount: 5000,
  category: 'material', date: '2025-02-01', status: 'approved',
};

const mockUpdate: Update = {
  id: 'u1', projectId: 'p1', title: 'Update 1', content: 'Content',
  createdAt: '2025-02-01T10:00:00Z', authorId: 't1', isClientVisible: true,
};

const mockComment: Comment = {
  id: 'cm1', updateId: 'u1', content: 'Comentário', authorId: 'c1',
  authorName: 'Ricardo', createdAt: '2025-02-01T11:00:00Z',
};

describe('projectStore', () => {
  beforeEach(() => {
    hydrateProjects([]);
    hydrateStages([]);
    hydrateCalls([]);
    hydrateComments([]);
    hydrateDocuments([]);
    hydrateUpdates([]);
    hydrateCosts([]);
  });

  describe('hydration', () => {
    it('hydrates projects correctly', () => {
      hydrateProjects([mockProject]);
      expect(getStoreProjects()).toHaveLength(1);
      expect(getStoreProjects()[0].name).toBe('Projeto Alpha');
    });

    it('hydrates stages correctly', () => {
      hydrateStages([mockStage]);
      expect(getStoreStages()).toHaveLength(1);
    });

    it('hydrates costs correctly', () => {
      hydrateCosts([mockCost]);
      expect(getStoreCosts()).toHaveLength(1);
      expect(getStoreCosts()[0].amount).toBe(5000);
    });

    it('hydrates multiple entities at once', () => {
      hydrateProjects([mockProject]);
      hydrateStages([mockStage]);
      hydrateCosts([mockCost, { ...mockCost, id: 'cost2', amount: 3000 }]);
      hydrateUpdates([mockUpdate]);
      hydrateComments([mockComment]);

      expect(getStoreProjects()).toHaveLength(1);
      expect(getStoreStages()).toHaveLength(1);
      expect(getStoreCosts()).toHaveLength(2);
      expect(getStoreUpdates()).toHaveLength(1);
      expect(getStoreComments()).toHaveLength(1);
    });

    it('replaces data on re-hydration', () => {
      hydrateProjects([mockProject]);
      expect(getStoreProjects()).toHaveLength(1);
      hydrateProjects([]);
      expect(getStoreProjects()).toHaveLength(0);
    });
  });

  describe('mutations', () => {
    it('adds a project with auto-generated stage', () => {
      const result = addProject({
        name: 'Novo Projeto', clientId: 'c1', description: 'Desc',
        address: 'Rua X', startDate: '2025-01-01', deadline: '2025-12-31',
        budget: 50000, status: 'active',
      });
      expect(result.id).toBeDefined();
      expect(getStoreProjects()).toHaveLength(1);
      expect(getStoreStages()).toHaveLength(1);
    });

    it('updates a project', () => {
      hydrateProjects([mockProject]);
      updateProject('p1', { name: 'Projeto Beta', budget: 200000 });
      const updated = getStoreProjects()[0];
      expect(updated.name).toBe('Projeto Beta');
      expect(updated.budget).toBe(200000);
    });

    it('deletes a project', () => {
      hydrateProjects([mockProject]);
      deleteProject('p1');
      expect(getStoreProjects()).toHaveLength(0);
    });

    it('adds a stage with correct order', () => {
      hydrateStages([mockStage]);
      const result = addStage({
        projectId: 'p1', name: 'Execução', leaderId: 't1',
        startDate: '2025-04-01', endDate: '2025-06-30',
      });
      expect(result.order).toBe(2);
      expect(getStoreStages()).toHaveLength(2);
    });

    it('updates stage status', () => {
      hydrateStages([mockStage]);
      updateStageStatus('s1', 'completed');
      expect(getStoreStages()[0].status).toBe('completed');
    });

    it('adds a call', () => {
      const result = addCall({ projectId: 'p1', title: 'Reunião', date: '2025-03-01' });
      expect(result.status).toBe('scheduled');
      expect(getStoreCalls()).toHaveLength(1);
    });

    it('adds a comment', () => {
      const result = addComment({ updateId: 'u1', content: 'Test comment' });
      expect(result.authorName).toBe('Ricardo Almeida');
      expect(getStoreComments()).toHaveLength(1);
    });

    it('adds a cost', () => {
      const result = addCost({
        projectId: 'p1', description: 'Cimento', amount: 1500,
        category: 'material', date: '2025-02-15', status: 'pending',
      });
      expect(result.amount).toBe(1500);
      expect(getStoreCosts()).toHaveLength(1);
    });
  });

  describe('stress: large dataset', () => {
    it('handles 1000 projects', () => {
      const projects = Array.from({ length: 1000 }, (_, i) => ({
        ...mockProject, id: `p${i}`, name: `Project ${i}`,
      }));
      hydrateProjects(projects);
      expect(getStoreProjects()).toHaveLength(1000);
    });

    it('handles 5000 costs across projects', () => {
      const costs = Array.from({ length: 5000 }, (_, i) => ({
        ...mockCost, id: `cost${i}`, projectId: `p${i % 100}`, amount: Math.random() * 10000,
      }));
      hydrateCosts(costs);
      expect(getStoreCosts()).toHaveLength(5000);
    });

    it('rapid mutations stay consistent', () => {
      for (let i = 0; i < 100; i++) {
        addProject({
          name: `Proj ${i}`, clientId: 'c1', description: '',
          address: '', startDate: '2025-01-01', deadline: '2025-12-31',
          budget: 1000, status: 'active',
        });
      }
      expect(getStoreProjects()).toHaveLength(100);
      expect(getStoreStages()).toHaveLength(100);
    });
  });
});
