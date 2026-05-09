import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format, differenceInCalendarDays, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowRight, ShieldCheck, Phone, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { getStoreProjects, getStoreCalls } from '@/stores/projectStore';

interface PendingItem {
  id: string;
  kind: 'approval' | 'call';
  title: string;
  context: string;
  meta: string;
  href: string;
  cta: string;
}

export function DashboardPendingActions() {
  const projects = getStoreProjects();
  const projectsById = new Map(projects.map(p => [p.id, p]));

  const { data: approvals = [] } = useQuery({
    queryKey: ['approvals-pending-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('approvals')
        .select('id, title, project_id, created_at, stage_id')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 30_000,
  });

  const now = new Date();
  const sevenDays = addDays(now, 7);
  const upcomingCalls = getStoreCalls()
    .filter(c => c.status === 'scheduled')
    .filter(c => {
      const d = new Date(c.date);
      return d >= now && d <= sevenDays;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const items: PendingItem[] = [];

  approvals.forEach(a => {
    const project = projectsById.get(a.project_id);
    if (!project) return;
    const days = differenceInCalendarDays(now, new Date(a.created_at));
    items.push({
      id: `a-${a.id}`,
      kind: 'approval',
      title: a.title,
      context: project.name,
      meta: days <= 0 ? 'aberta hoje' : `aberta há ${days}d`,
      href: `/client/projects/${a.project_id}?tab=approvals`,
      cta: 'Decidir',
    });
  });

  upcomingCalls.forEach(c => {
    const project = projectsById.get(c.projectId);
    items.push({
      id: `c-${c.id}`,
      kind: 'call',
      title: c.title,
      context: project?.name ?? 'Chamada agendada',
      meta: format(new Date(c.date), "dd MMM · HH:mm", { locale: ptBR }),
      href: '/client/calls',
      cta: 'Confirmar',
    });
  });

  const visible = items.slice(0, 6);
  const overflow = items.length - visible.length;

  return (
    <section className="space-y-2 w-full">
      <div className="flex items-center justify-between w-full">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.07em] text-muted-foreground/60">
          Pendências com você
        </h2>
        {items.length > 0 && (
          <span className="font-mono-data text-[10px] text-muted-foreground/60">
            {items.length} {items.length === 1 ? 'item' : 'itens'}
          </span>
        )}
      </div>

      <div className="overflow-hidden rounded-[6px] border border-border bg-card">
        {items.length === 0 ? (
          <div className="flex items-center gap-3 px-5 py-4">
            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--status-success))]" />
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-foreground">Nada depende de você agora.</p>
              <p className="text-[11px] text-muted-foreground">Quando a KL precisar de uma decisão sua, aparece aqui.</p>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {visible.map((item, i) => {
              const Icon = item.kind === 'approval' ? ShieldCheck : Phone;
              return (
                <li key={item.id}>
                  <Link
                    to={item.href}
                    className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-accent/40"
                  >
                    <span className="font-mono-data text-[10px] tabular-nums text-muted-foreground/60 w-4 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-[12px] font-medium text-foreground">{item.title}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {item.context} · <span className="font-mono-data text-[10px]">{item.meta}</span>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-foreground opacity-70 transition-opacity group-hover:opacity-100">
                      {item.cta} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
            {overflow > 0 && (
              <li>
                <Link
                  to="/client/approvals"
                  className="flex items-center justify-between px-5 py-2.5 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground"
                >
                  + {overflow} pendência{overflow > 1 ? 's' : ''} a mais
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  );
}