import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useProjectStore, getStoreProjects } from '@/stores/projectStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ClientApprovals } from '@/components/ClientApprovals';
import { EmptyState } from '@/components/EmptyState';
import { ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

type StatusTab = 'pending' | 'approved' | 'rejected' | 'all';

export default function ClientApprovalsPage() {
  useProjectStore();
  const projects = getStoreProjects();
  const projectIds = projects.map((p) => p.id);
  const [tab, setTab] = useState<StatusTab>('pending');

  const { data: counts } = useQuery({
    queryKey: ['client-approvals-counts', projectIds.slice().sort().join('|')],
    enabled: projectIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('approvals')
        .select('id, status, project_id')
        .in('project_id', projectIds);
      if (error) throw error;
      const tally = { pending: 0, approved: 0, rejected: 0, all: data?.length || 0 };
      (data || []).forEach((a: any) => {
        if (a.status === 'pending') tally.pending++;
        else if (a.status === 'approved') tally.approved++;
        else if (a.status === 'rejected') tally.rejected++;
      });
      return tally;
    },
  });

  const filteredProjects = useMemo(
    () => projects.filter((p) => !['completed', 'lost'].includes(p.status)),
    [projects],
  );

  if (projects.length === 0) {
    return (
      <div className="p-5 md:p-8">
        <EmptyState
          icon={ShieldCheck}
          title="Nenhuma obra ativa"
          description="Quando houver obras em andamento, suas aprovações pendentes aparecerão aqui."
        />
      </div>
    );
  }

  return (
    <motion.div
      className="p-5 md:p-8 space-y-5 md:space-y-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: 'easeOut' } }}
    >
      <header className="flex items-baseline justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-foreground">Aprovações</h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Revise solicitações pendentes e registre sua decisão.
          </p>
        </div>
        {counts && counts.pending > 0 && (
          <span className="font-mono-data text-[12px] tabular-nums px-2 py-1 rounded-[6px] bg-status-warning/12 text-status-warning border border-status-warning/30">
            {counts.pending} pendente{counts.pending !== 1 ? 's' : ''}
          </span>
        )}
      </header>

      <Tabs value={tab} onValueChange={(v) => setTab(v as StatusTab)}>
        <TabsList className="h-auto p-1 gap-0.5">
          <TabsTrigger value="pending" className="px-3 py-1.5 text-[12.5px]">
            Pendentes {counts && counts.pending > 0 && <span className="ml-1.5 font-mono-data tabular-nums text-muted-foreground">({counts.pending})</span>}
          </TabsTrigger>
          <TabsTrigger value="approved" className="px-3 py-1.5 text-[12.5px]">Aprovadas</TabsTrigger>
          <TabsTrigger value="rejected" className="px-3 py-1.5 text-[12.5px]">Reprovadas</TabsTrigger>
          <TabsTrigger value="all" className="px-3 py-1.5 text-[12.5px]">Todas</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-5 space-y-6">
          {filteredProjects.map((project) => (
            <section key={project.id} className="panel p-4 md:p-5">
              <header className="flex items-baseline justify-between mb-3">
                <h2 className="text-[14px] font-semibold text-foreground">{project.name}</h2>
                <a
                  href={`/client/projects/${project.id}?tab=approvals`}
                  className="text-[11.5px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  Abrir obra →
                </a>
              </header>
              <ClientApprovals projectId={project.id} />
            </section>
          ))}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}