import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Project, Call, Comment, Cost, Stage, ProjectDocument } from '@/types';
import { toast } from 'sonner';
import {
  hydrateProjects, hydrateStages, hydrateCalls, hydrateComments,
  hydrateDocuments, hydrateUpdates, hydrateCosts,
} from '@/stores/projectStore';

export function useAddProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string; clientId: string; description: string; address: string;
      startDate: string; deadline: string; budget: number; status: Project['status'];
    }) => {
      const id = crypto.randomUUID();
      const stageId = crypto.randomUUID();
      const { error } = await supabase.from('projects').insert({
        id, name: data.name, client_id: data.clientId, status: data.status,
        current_stage_id: stageId, start_date: data.startDate, deadline: data.deadline,
        budget: data.budget, spent: 0, description: data.description, address: data.address,
      });
      if (error) throw error;

      const { error: stageErr } = await supabase.from('stages').insert({
        id: stageId, project_id: id, name: 'Planejamento', order: 1,
        status: 'in_progress', leader_id: 't1', member_ids: [],
        start_date: data.startDate, end_date: data.deadline, progress: 0,
      });
      if (stageErr) throw stageErr;
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['stages'] });
      toast.success('Projeto criado com sucesso');
    },
    onError: () => toast.error('Erro ao criar projeto'),
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & Partial<{
      name: string; status: Project['status']; budget: number; spent: number;
      deadline: string; description: string; address: string; clientId: string;
      startDate: string;
    }>) => {
      const mapped: Record<string, any> = {};
      if (data.name !== undefined) mapped.name = data.name;
      if (data.status !== undefined) mapped.status = data.status;
      if (data.budget !== undefined) mapped.budget = data.budget;
      if (data.spent !== undefined) mapped.spent = data.spent;
      if (data.deadline !== undefined) mapped.deadline = data.deadline;
      if (data.description !== undefined) mapped.description = data.description;
      if (data.address !== undefined) mapped.address = data.address;
      if (data.clientId !== undefined) mapped.client_id = data.clientId;
      if (data.startDate !== undefined) mapped.start_date = data.startDate;
      const { error } = await supabase.from('projects').update(mapped).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Projeto atualizado');
    },
    onError: () => toast.error('Erro ao atualizar projeto'),
  });
}

export function useAddCall() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { projectId: string; title: string; date: string; notes?: string }) => {
      const { error } = await supabase.from('calls').insert({
        id: crypto.randomUUID(), project_id: data.projectId, title: data.title,
        date: data.date, status: 'scheduled', attendees: [], notes: data.notes || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['calls'] });
      toast.success('Chamada agendada');
    },
    onError: () => toast.error('Erro ao agendar chamada'),
  });
}

export function useAddComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { updateId: string; content: string; authorId: string; authorName: string }) => {
      const { error } = await supabase.from('comments').insert({
        id: crypto.randomUUID(), update_id: data.updateId, content: data.content,
        author_id: data.authorId, author_name: data.authorName,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['comments'] });
    },
    onError: () => toast.error('Erro ao adicionar comentário'),
  });
}

export function useAddStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      projectId: string; name: string; leaderId: string;
      startDate: string; endDate: string; order: number;
    }) => {
      const { error } = await supabase.from('stages').insert({
        id: crypto.randomUUID(), project_id: data.projectId, name: data.name,
        order: data.order, status: 'pending', leader_id: data.leaderId,
        member_ids: [], start_date: data.startDate, end_date: data.endDate, progress: 0,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stages'] });
      toast.success('Etapa criada');
    },
    onError: () => toast.error('Erro ao criar etapa'),
  });
}

export function useAddCost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      projectId: string; description: string; amount: number;
      category: Cost['category']; date: string; status: Cost['status'];
      vendor?: string; stageId?: string;
    }) => {
      const { error } = await supabase.from('costs').insert({
        id: crypto.randomUUID(), project_id: data.projectId, description: data.description,
        amount: data.amount, category: data.category, date: data.date,
        status: data.status, vendor: data.vendor || null, stage_id: data.stageId || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['costs'] });
      toast.success('Custo adicionado');
    },
    onError: () => toast.error('Erro ao adicionar custo'),
  });
}

export function useUpdateStageStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ stageId, status }: { stageId: string; status: Stage['status'] }) => {
      const { error } = await supabase.from('stages').update({ status }).eq('id', stageId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stages'] });
    },
    onError: () => toast.error('Erro ao atualizar etapa'),
  });
}

export function useAddDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      projectId: string; name: string; type: ProjectDocument['type']; file: File;
    }) => {
      const id = crypto.randomUUID();
      const ext = data.file.name.split('.').pop() || 'bin';
      const storagePath = `${data.projectId}/${id}.${ext}`;

      // Upload to storage
      const { error: uploadErr } = await supabase.storage
        .from('company-assets')
        .upload(storagePath, data.file, { upsert: true });
      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from('company-assets')
        .getPublicUrl(storagePath);

      const size = data.file.size < 1024 * 1024
        ? `${(data.file.size / 1024).toFixed(0)} KB`
        : `${(data.file.size / (1024 * 1024)).toFixed(1)} MB`;

      const { error } = await supabase.from('documents').insert({
        id, project_id: data.projectId, name: data.name, type: data.type,
        url: urlData.publicUrl, size, uploaded_by: 'current_user',
        uploaded_at: new Date().toISOString().slice(0, 10),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Documento enviado');
    },
    onError: () => toast.error('Erro ao enviar documento'),
  });
}
