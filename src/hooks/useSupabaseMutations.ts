import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Project, Call, Comment, Cost, Stage, ProjectDocument } from '@/types';
import { toast } from 'sonner';

export function useAddProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string; clientId: string; description: string; address: string;
      startDate: string; deadline: string; budget: number; status: Project['status'];
    }) => {
      const id = crypto.randomUUID();
      const stageId = crypto.randomUUID();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Não autenticado');

      const { error } = await supabase.from('projects').insert({
        id, name: data.name, client_id: data.clientId, status: data.status,
        current_stage_id: stageId, start_date: data.startDate, deadline: data.deadline,
        budget: data.budget, spent: 0, description: data.description, address: data.address,
      });
      if (error) throw error;

      const { error: stageErr } = await supabase.from('stages').insert({
        id: stageId, project_id: id, name: 'Planejamento', order: 1,
        status: 'in_progress', leader_id: user.id, member_ids: [],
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

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      // Delete dependent data first (stages, costs, calls, documents, updates)
      await supabase.from('costs').delete().eq('project_id', id);
      await supabase.from('calls').delete().eq('project_id', id);
      await supabase.from('documents').delete().eq('project_id', id);
      // Delete comments on updates of this project
      const { data: projectUpdates } = await supabase.from('updates').select('id').eq('project_id', id);
      if (projectUpdates?.length) {
        const updateIds = projectUpdates.map(u => u.id);
        await supabase.from('comments').delete().in('update_id', updateIds);
      }
      await supabase.from('updates').delete().eq('project_id', id);
      await supabase.from('checklist_items').delete().in('stage_id',
        (await supabase.from('stages').select('id').eq('project_id', id)).data?.map(s => s.id) || []
      );
      await supabase.from('stages').delete().eq('project_id', id);
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['stages'] });
      qc.invalidateQueries({ queryKey: ['costs'] });
      qc.invalidateQueries({ queryKey: ['calls'] });
      qc.invalidateQueries({ queryKey: ['documents'] });
      qc.invalidateQueries({ queryKey: ['updates'] });
      qc.invalidateQueries({ queryKey: ['comments'] });
      toast.success('Projeto excluído');
    },
    onError: () => toast.error('Erro ao excluir projeto'),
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
    mutationFn: async (data: { updateId: string; content: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Não autenticado');

      // Get profile for display name
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle();
      const authorName = profile?.full_name || user.email || 'Usuário';

      const { error } = await supabase.from('comments').insert({
        id: crypto.randomUUID(), update_id: data.updateId, content: data.content,
        author_id: user.id, author_name: authorName,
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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Não autenticado');

      const id = crypto.randomUUID();
      const ext = data.file.name.split('.').pop() || 'bin';
      const storagePath = `${data.projectId}/${id}.${ext}`;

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
        url: urlData.publicUrl, size, uploaded_by: user.id,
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
