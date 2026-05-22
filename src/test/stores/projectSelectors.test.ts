import { describe, it, expect, beforeEach } from 'vitest';
import {
  hydrateProjects, hydrateStages, hydrateCosts, hydrateUpdates,
  hydrateComments, hydrateDocuments, hydrateCalls,
} from '@/stores/projectStore';
import {
  getProjectStages, getProjectProgress, getProjectUpdates,
  getProjectDocuments, getProjectCalls, getProjectCosts,
  getUpdateComments, getProjectTimeline, getProjectSpent,
} from '@/stores/projectSelectors';
import type { Stage, Cost, Update, Comment, ProjectDocument, Call } from '@/types';

const makeStage = (id: string, projectId: string, order: number, progress: number, status: Stage['status'] = 'in_progress'): Stage => ({
  id, projectId, name: `Stage ${order}`, order, status,
  leaderId: 't1', memberIds: [], startDate: '2025-01-01', endDate: '2025-06-30', progress,
});

const makeCost = (id: string, projectId: string, amount: number): Cost => ({
  id, projectId, description: 'Cost', amount, category: 'material',
  date: '2025-02-01', status: 'approved',
});

const makeUpdate = (id: string, projectId: string, createdAt: string): Update => ({
  id, projectId, title: `Update ${id}`, content: 'Content',
  createdAt, authorId: 't1', isClientVisible: true,
});

describe('projectSelectors', () => {
  beforeEach(() => {
    hydrateProjects([]);
    hydrateStages([]);
    hydrateCosts([]);
    hydrateUpdates([]);
    hydrateComments([]);
    hydrateDocuments([]);
    hydrateCalls([]);
  });

  describe('getProjectStages', () => {
    it('returns stages sorted by order', () => {
      hydrateStages([
        makeStage('s3', 'p1', 3, 0),
        makeStage('s1', 'p1', 1, 50),
        makeStage('s2', 'p1', 2, 25),
      ]);
      const stages = getProjectStages('p1');
      expect(stages.map(s => s.order)).toEqual([1, 2, 3]);
    });

    it('filters by projectId', () => {
      hydrateStages([
        makeStage('s1', 'p1', 1, 50),
        makeStage('s2', 'p2', 1, 30),
      ]);
      expect(getProjectStages('p1')).toHaveLength(1);
      expect(getProjectStages('p2')).toHaveLength(1);
    });

    it('returns empty for unknown project', () => {
      expect(getProjectStages('unknown')).toHaveLength(0);
    });
  });

  describe('getProjectProgress', () => {
    it('averages stage progress', () => {
      hydrateStages([
        makeStage('s1', 'p1', 1, 100),
        makeStage('s2', 'p1', 2, 50),
      ]);
      expect(getProjectProgress('p1')).toBe(75);
    });

    it('returns 0 for no stages', () => {
      expect(getProjectProgress('p1')).toBe(0);
    });
  });

  describe('getProjectSpent', () => {
    it('sums all costs for a project', () => {
      hydrateCosts([
        makeCost('c1', 'p1', 5000),
        makeCost('c2', 'p1', 3000),
        makeCost('c3', 'p2', 10000),
      ]);
      expect(getProjectSpent('p1')).toBe(8000);
      expect(getProjectSpent('p2')).toBe(10000);
    });

    it('returns 0 when no costs exist', () => {
      expect(getProjectSpent('p1')).toBe(0);
    });

    it('handles large number of costs correctly', () => {
      const costs = Array.from({ length: 1000 }, (_, i) => makeCost(`c${i}`, 'p1', 100));
      hydrateCosts(costs);
      expect(getProjectSpent('p1')).toBe(100000);
    });
  });

  describe('getProjectTimeline', () => {
    it('combines updates, documents, calls, stages into timeline', () => {
      hydrateUpdates([makeUpdate('u1', 'p1', '2025-03-01T10:00:00Z')]);
      hydrateDocuments([{
        id: 'd1', projectId: 'p1', name: 'Contrato.pdf', type: 'contract' as const,
        url: '/file.pdf', size: '1 MB', uploadedAt: '2025-02-15', uploadedBy: 'c1',
      }]);
      hydrateCalls([{
        id: 'call1', projectId: 'p1', title: 'Reunião', date: '2025-02-20T14:00:00Z',
        status: 'completed' as const, attendees: ['t1'], notes: 'Notas',
      }]);
      hydrateStages([makeStage('s1', 'p1', 1, 100, 'completed')]);

      const timeline = getProjectTimeline('p1');
      expect(timeline).toHaveLength(5);
      expect(timeline.map(entry => entry.type)).toEqual(
        expect.arrayContaining(['update', 'document', 'call', 'stage_change']),
      );
      // Should be sorted newest first
      expect(new Date(timeline[0].createdAt).getTime())
        .toBeGreaterThanOrEqual(new Date(timeline[timeline.length - 1].createdAt).getTime());
    });

    it('returns empty for project with no data', () => {
      expect(getProjectTimeline('p1')).toHaveLength(0);
    });

    it('handles 500 timeline entries without errors', () => {
      const updates = Array.from({ length: 500 }, (_, i) =>
        makeUpdate(`u${i}`, 'p1', new Date(2025, 0, 1 + (i % 365)).toISOString())
      );
      hydrateUpdates(updates);
      const timeline = getProjectTimeline('p1');
      expect(timeline).toHaveLength(500);
    });
  });

  describe('getUpdateComments', () => {
    it('filters comments by updateId', () => {
      hydrateComments([
        { id: 'cm1', updateId: 'u1', content: 'A', authorId: 'c1', authorName: 'R', createdAt: '2025-01-01T00:00:00Z' },
        { id: 'cm2', updateId: 'u2', content: 'B', authorId: 'c1', authorName: 'R', createdAt: '2025-01-01T00:00:00Z' },
        { id: 'cm3', updateId: 'u1', content: 'C', authorId: 'c1', authorName: 'R', createdAt: '2025-01-01T00:00:00Z' },
      ]);
      expect(getUpdateComments('u1')).toHaveLength(2);
      expect(getUpdateComments('u2')).toHaveLength(1);
    });
  });
});
