import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Client, TeamMember, Project, Stage, ChecklistItem } from '@/types';

interface DbProject {
  id: string;
  name: string;
  client_id: string;
  status: string;
  current_stage_id: string | null;
  start_date: string;
  deadline: string;
  budget: number;
  spent: number;
  description: string;
  address: string | null;
}

interface DbStage {
  id: string;
  project_id: string;
  name: string;
  order: number;
  status: string;
  leader_id: string;
  member_ids: string[];
  start_date: string;
  end_date: string;
  progress: number;
}

interface DbChecklistItem {
  id: string;
  stage_id: string;
  label: string;
  completed: boolean;
  order: number;
}

function mapProject(p: DbProject): Project {
  return {
    id: p.id,
    name: p.name,
    clientId: p.client_id,
    status: p.status as Project['status'],
    currentStageId: p.current_stage_id || '',
    startDate: p.start_date,
    deadline: p.deadline,
    budget: Number(p.budget),
    spent: Number(p.spent),
    description: p.description,
    address: p.address || undefined,
  };
}

function mapStage(s: DbStage, checklist: ChecklistItem[]): Stage {
  return {
    id: s.id,
    projectId: s.project_id,
    name: s.name,
    order: s.order,
    status: s.status as Stage['status'],
    leaderId: s.leader_id,
    memberIds: s.member_ids || [],
    startDate: s.start_date,
    endDate: s.end_date,
    progress: s.progress,
    checklist: checklist.length > 0 ? checklist : undefined,
  };
}

export function useClientsQuery() {
  return useQuery({
    queryKey: ['clients'],
    queryFn: async (): Promise<Client[]> => {
      const { data, error } = await supabase.from('clients').select('*');
      if (error) throw error;
      return (data || []) as Client[];
    },
  });
}

export function useTeamMembersQuery() {
  return useQuery({
    queryKey: ['team_members'],
    queryFn: async (): Promise<TeamMember[]> => {
      const { data, error } = await supabase.from('team_members').select('*');
      if (error) throw error;
      return (data || []) as TeamMember[];
    },
  });
}

export function useProjectsQuery() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: async (): Promise<Project[]> => {
      const { data, error } = await supabase.from('projects').select('*');
      if (error) throw error;
      return (data || []).map((p: any) => mapProject(p));
    },
  });
}

export function useStagesQuery() {
  return useQuery({
    queryKey: ['stages'],
    queryFn: async (): Promise<Stage[]> => {
      const [stagesRes, checklistRes] = await Promise.all([
        supabase.from('stages').select('*').order('order'),
        supabase.from('checklist_items').select('*').order('order'),
      ]);
      if (stagesRes.error) throw stagesRes.error;
      if (checklistRes.error) throw checklistRes.error;

      const checklistByStage: Record<string, ChecklistItem[]> = {};
      for (const item of (checklistRes.data || []) as DbChecklistItem[]) {
        if (!checklistByStage[item.stage_id]) checklistByStage[item.stage_id] = [];
        checklistByStage[item.stage_id].push({
          id: item.id,
          label: item.label,
          completed: item.completed,
        });
      }

      return (stagesRes.data || []).map((s: any) =>
        mapStage(s, checklistByStage[s.id] || [])
      );
    },
  });
}
