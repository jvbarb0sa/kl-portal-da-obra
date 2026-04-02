import { differenceInDays, format, isToday, isPast, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages, getProjectSpent, getProjectCalls } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getTeamMembers } from '@/stores/teamStore';
import { getClient } from '@/stores/clientStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { EmptyState } from '@/components/EmptyState';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/AuthProvider';
import { usePresence } from '@/hooks/usePresence';
import { relativeTime } from '@/lib/relativeTime';
import type { Project, Stage } from '@/types';
import {
  ArrowRight, AlertTriangle, Calendar, ChevronRight, Clock, LayoutGrid,
  Activity, Users, DollarSign, TrendingUp, Target, Zap, CheckCircle2,
  ExternalLink, Briefcase
} from 'lucide-react';

/* ── Helpers ── */
function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

type Priority = 'risk' | 'attention' | 'normal';

function getProjectPriority(project: Project, progress: number, stages: Stage[]): Priority {
  if (project.status === 'risk') return 'risk';
  const daysLeft = differenceInDays(new Date(project.deadline), new Date());
  if (daysLeft < 0) return 'risk';
  const blocked = stages.some(s => s.status === 'blocked');
  if (blocked || daysLeft < 14 || project.status === 'cooling') return 'attention';
  return 'normal';
}

function getNextStep(project: Project, stages: Stage[], progress: number): string {
  if (stages.length === 0) return 'Definir etapas';
  if (progress === 0) return 'Iniciar primeira etapa';
  const blocked = stages.find(s => s.status === 'blocked');
  if (blocked) return `Desbloquear: ${blocked.name}`;
  const inProg = stages.find(s => s.status === 'in_progress');
  if (inProg) return `Avançar: ${inProg.name}`;
  if (progress === 100) return 'Finalizar projeto';
  const next = stages.find(s => s.status === 'pending');
  if (next) return `Iniciar: ${next.name}`;
  return 'Revisar cronograma';
}

/* ── Main ── */
const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs, updates } = useProjectStore();
  const { user, profile } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const teamMembers = getTeamMembers();

  const today = new Date();
  const firstName = profile?.full_name?.split(' ')[0] || 'Gestor';

  if (projects.length === 0) {
    return (
      <div className="p-7">
        <EmptyState
          icon={LayoutGrid}
          title="Nenhum projeto ainda"
          description="Comece criando seu primeiro projeto para visualizar o dashboard."
          actionLabel="Criar primeiro projeto"
          onAction={() => navigate('/internal/projects')}
        />
      </div>
    );
  }

  // ── Data calculations ──
  const activeProjects = projects.filter(p => p.status === 'active' || p.status === 'risk');
  const riskProjects = projects.filter(p => p.status === 'risk');
  const pendingCosts = costs.filter(c => c.status === 'pending');
  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = projects.reduce((s, p) => s + getProjectSpent(p.id), 0);

  // Projects with enriched data
  const enrichedProjects = activeProjects.map(p => {
    const stages = getProjectStages(p.id);
    const progress = getProjectProgressWithChecklist(p.id);
    const priority = getProjectPriority(p, progress, stages);
    const nextStep = getNextStep(p, stages, progress);
    const client = getClient(p.clientId);
    const daysLeft = differenceInDays(new Date(p.deadline), today);
    const insight = getOperationalInsight(stages, progress, p);
    return { ...p, stages, progress, priority, nextStep, client, daysLeft, insight };
  }).sort((a, b) => {
    const order: Record<Priority, number> = { risk: 0, attention: 1, normal: 2 };
    return order[a.priority] - order[b.priority];
  });

  const needsAttention = enrichedProjects.filter(p => p.priority !== 'normal');
  const avgProgress = activeProjects.length > 0
    ? activeProjects.reduce((s, p) => s + getProjectProgressWithChecklist(p.id), 0) / activeProjects.length
    : 0;
  const onTimeCount = enrichedProjects.filter(p => p.priority === 'normal').length;
  const belowExpected = enrichedProjects.filter(p => p.priority === 'attention').length;

  // Today's calls and upcoming
  const scheduledCalls = calls.filter(c => c.status === 'scheduled');
  const todayCalls = scheduledCalls.filter(c => isToday(new Date(c.date)));
  const upcomingCalls = scheduledCalls
    .filter(c => !isToday(new Date(c.date)) && new Date(c.date) > today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  // Attention items for decision module
  const attentionItems: { label: string; context: string; href: string; type: 'risk' | 'warning' | 'action' }[] = [];

  riskProjects.forEach(p => {
    attentionItems.push({
      label: `${p.name} em risco`,
      context: 'Requer ação imediata',
      href: `/internal/projects/${p.id}`,
      type: 'risk',
    });
  });

  const overdueProjects = enrichedProjects.filter(p => p.daysLeft < 0);
  overdueProjects.forEach(p => {
    if (!riskProjects.find(r => r.id === p.id)) {
      attentionItems.push({
        label: `${p.name} — prazo ultrapassado`,
        context: `${Math.abs(p.daysLeft)} dias de atraso`,
        href: `/internal/projects/${p.id}`,
        type: 'risk',
      });
    }
  });

  if (pendingCosts.length > 0) {
    attentionItems.push({
      label: `${pendingCosts.length} custos aguardando aprovação`,
      context: formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0)),
      href: '/internal/costs',
      type: 'warning',
    });
  }

  const noStages = activeProjects.filter(p => getProjectStages(p.id).length === 0);
  noStages.forEach(p => {
    attentionItems.push({
      label: `${p.name} sem etapas definidas`,
      context: 'Cronograma não configurado',
      href: `/internal/projects/${p.id}`,
      type: 'action',
    });
  });

  // Team load analysis
  const stagesByLeader = new Map<string, number>();
  activeProjects.forEach(p => {
    getProjectStages(p.id).filter(s => s.status === 'in_progress').forEach(s => {
      stagesByLeader.set(s.leaderId, (stagesByLeader.get(s.leaderId) || 0) + 1);
    });
  });
  const overloadedMembers = teamMembers.filter(m => (stagesByLeader.get(m.id) || 0) > 3);
  const unassignedStages = activeProjects.flatMap(p =>
    getProjectStages(p.id).filter(s => s.status === 'in_progress' && !s.leaderId)
  );

  // Recent activity
  const recentUpdates = [...updates]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const projectMap = new Map(projects.map(p => [p.id, p.name]));

  return (
    <div className="p-5 md:p-7 space-y-5">
      {/* ═══════════ 1. HERO ═══════════ */}
      <div className="surface-hero relative overflow-hidden" style={{ borderRadius: 16 }}>
        <div className="px-6 py-5 md:px-8 md:py-6">
          <p className="text-black-haze-400 uppercase tracking-[0.14em] mb-1" style={{ fontSize: 10, fontWeight: 600 }}>
            {format(today, "EEEE, dd 'de' MMMM", { locale: ptBR })}
          </p>
          <h1 className="text-foreground" style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.2 }}>
            {getGreeting()}, {firstName}
          </h1>

          {/* Operational facts strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3">
            <span className="flex items-center gap-1.5 text-[11.5px] text-black-haze-500">
              <Briefcase className="h-3.5 w-3.5" />
              <strong className="text-foreground font-semibold">{activeProjects.length}</strong> obras ativas
            </span>
            {needsAttention.length > 0 && (
              <span className="flex items-center gap-1.5 text-[11.5px] text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                <strong className="font-semibold">{needsAttention.length}</strong> exigem atenção
              </span>
            )}
            {todayCalls.length > 0 && (
              <span className="flex items-center gap-1.5 text-[11.5px] text-black-haze-500">
                <Calendar className="h-3.5 w-3.5" />
                <strong className="text-foreground font-semibold">{todayCalls.length}</strong> compromisso{todayCalls.length !== 1 ? 's' : ''} hoje
              </span>
            )}
            {onlineUsers.size > 0 && (
              <span className="flex items-center gap-1.5 text-[11.5px] text-black-haze-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <strong className="text-foreground font-semibold">{onlineUsers.size}</strong> online
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ═══════════ 2. ATTENTION TODAY ═══════════ */}
      {attentionItems.length > 0 ? (
        <div className="surface-primary" style={{ borderRadius: 12 }}>
          <div className="px-5 py-3 border-b border-border flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500" />
            <h2 className="text-[13px] font-semibold text-foreground">Atenção Hoje</h2>
            <span className="ml-auto text-[10px] font-semibold text-black-haze-400 uppercase tracking-wider">
              {attentionItems.length} {attentionItems.length === 1 ? 'item' : 'itens'}
            </span>
          </div>
          <div className="divide-y divide-border/50">
            {attentionItems.slice(0, 5).map((item, i) => (
              <Link
                key={i}
                to={item.href}
                className="group flex items-center gap-3.5 px-5 py-3 hover:bg-accent/50 transition-colors"
              >
                <div className={`w-2 h-2 rounded-full shrink-0 ${
                  item.type === 'risk' ? 'bg-destructive' : item.type === 'warning' ? 'bg-amber-500' : 'bg-primary'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-foreground truncate">{item.label}</p>
                  <p className="text-[11px] text-black-haze-400 mt-0.5">{item.context}</p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-black-haze-300 group-hover:text-foreground transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 px-2 py-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <p className="text-[12.5px] text-black-haze-400 font-medium">
            Nenhum item crítico hoje — operação sob controle
          </p>
        </div>
      )}

      {/* ═══════════ 3. OBRAS QUE EXIGEM AÇÃO ═══════════ */}
      <div className="surface-primary" style={{ borderRadius: 12 }}>
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-black-haze-400" />
            <h2 className="text-[13px] font-semibold text-foreground">Obras que Exigem Ação</h2>
          </div>
          <Link
            to="/internal/projects"
            className="text-[11px] font-semibold text-black-haze-400 hover:text-foreground transition-colors flex items-center gap-1 group"
          >
            Todos os projetos
            <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
        <div className="divide-y divide-border/40">
          {enrichedProjects.slice(0, 6).map((p) => (
            <Link
              key={p.id}
              to={`/internal/projects/${p.id}`}
              className="group flex items-center gap-4 px-5 py-3.5 hover:bg-accent/40 transition-colors"
            >
              {/* Priority indicator */}
              <div className={`w-1 h-10 rounded-full shrink-0 ${
                p.priority === 'risk' ? 'bg-destructive'
                : p.priority === 'attention' ? 'bg-amber-500'
                : 'bg-emerald-500'
              }`} />

              {/* Name + Client */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[13px] font-semibold text-foreground truncate">{p.name}</p>
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    p.priority === 'risk' ? 'bg-destructive/10 text-destructive'
                    : p.priority === 'attention' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  }`}>
                    {p.priority === 'risk' ? 'Risco' : p.priority === 'attention' ? 'Atenção' : 'OK'}
                  </span>
                </div>
                <p className="text-[11px] text-black-haze-400 mt-0.5">{p.client?.company}</p>
              </div>

              {/* Progress */}
              <div className="w-20 shrink-0 hidden md:block">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold font-mono-data text-foreground">{p.progress}%</span>
                </div>
                <div className="h-[4px] bg-black-haze-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(p.progress, p.progress > 0 ? 3 : 0)}%`,
                      background: p.progress === 100 ? 'hsl(var(--status-success))' : 'hsl(var(--navy))',
                    }}
                  />
                </div>
              </div>

              {/* Next step */}
              <div className="hidden lg:block min-w-0 max-w-[180px]">
                <p className="text-[10px] text-black-haze-400 uppercase tracking-wider font-semibold">Próximo</p>
                <p className="text-[11px] text-foreground font-medium truncate">{p.nextStep}</p>
              </div>

              {/* Deadline */}
              <div className="hidden xl:block text-right shrink-0">
                <p className="text-[10px] text-black-haze-400 uppercase tracking-wider font-semibold">Prazo</p>
                <p className={`text-[11px] font-semibold font-mono-data ${
                  p.daysLeft < 0 ? 'text-destructive' : p.daysLeft < 14 ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'
                }`}>
                  {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d atraso` : `${p.daysLeft}d`}
                </p>
              </div>

              <ArrowRight className="h-3.5 w-3.5 text-black-haze-300 group-hover:text-foreground transition-all group-hover:translate-x-0.5 shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* ═══════════ GRID: Agenda + Health + Team ═══════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* ── 4. OPERATIONAL AGENDA ── */}
        <div className="surface-support" style={{ borderRadius: 12 }}>
          <div className="px-5 py-3 border-b border-border flex items-center gap-2">
            <Calendar className="h-4 w-4 text-black-haze-400" />
            <h2 className="text-[13px] font-semibold text-foreground">Agenda Operacional</h2>
          </div>
          <div className="px-5 py-3 space-y-2.5">
            {todayCalls.length > 0 && (
              <div>
                <p className="text-[9px] uppercase tracking-wider font-bold text-black-haze-400 mb-1.5">Hoje</p>
                {todayCalls.map(c => (
                  <div key={c.id} className="flex items-center gap-2 py-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <p className="text-[12px] font-medium text-foreground truncate flex-1">{c.title}</p>
                    <span className="text-[10px] font-mono-data text-black-haze-400">
                      {format(new Date(c.date), 'HH:mm')}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {upcomingCalls.length > 0 && (
              <div>
                <p className="text-[9px] uppercase tracking-wider font-bold text-black-haze-400 mb-1.5">Próximos</p>
                {upcomingCalls.map(c => (
                  <div key={c.id} className="flex items-center gap-2 py-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-black-haze-300 shrink-0" />
                    <p className="text-[12px] text-foreground truncate flex-1">{c.title}</p>
                    <span className="text-[10px] font-mono-data text-black-haze-400">
                      {format(new Date(c.date), "dd MMM", { locale: ptBR })}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {todayCalls.length === 0 && upcomingCalls.length === 0 && (
              <p className="text-[12px] text-black-haze-400 py-3 text-center">Nenhum compromisso agendado</p>
            )}
          </div>
        </div>

        {/* ── 5. OPERATIONS HEALTH ── */}
        <div className="surface-support" style={{ borderRadius: 12 }}>
          <div className="px-5 py-3 border-b border-border flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-black-haze-400" />
            <h2 className="text-[13px] font-semibold text-foreground">Saúde Operacional</h2>
          </div>
          <div className="px-5 py-4 space-y-3">
            <HealthMetric label="Obras ativas" value={String(activeProjects.length)} />
            <HealthMetric label="No prazo" value={String(onTimeCount)} tone="positive" />
            <HealthMetric label="Atenção" value={String(belowExpected)} tone={belowExpected > 0 ? 'warning' : 'positive'} />
            <HealthMetric label="Em risco" value={String(riskProjects.length)} tone={riskProjects.length > 0 ? 'risk' : 'positive'} />
            <HealthMetric label="Progresso médio" value={`${Math.round(avgProgress)}%`} />
            {pendingCosts.length > 0 && (
              <HealthMetric
                label="Bloqueio financeiro"
                value={`${pendingCosts.length} pendentes`}
                tone="warning"
              />
            )}
          </div>
        </div>

        {/* ── 6. TEAM & LOAD ── */}
        <div className="surface-support" style={{ borderRadius: 12 }}>
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-black-haze-400" />
              <h2 className="text-[13px] font-semibold text-foreground">Equipe</h2>
            </div>
            <Link
              to="/internal/team"
              className="text-[10px] font-semibold text-black-haze-400 hover:text-foreground transition-colors"
            >
              Gerenciar →
            </Link>
          </div>
          <div className="px-5 py-4 space-y-3">
            <HealthMetric label="Profissionais cadastrados" value={String(teamMembers.length)} />
            <HealthMetric label="Online agora" value={String(onlineUsers.size)} tone="positive" />
            {overloadedMembers.length > 0 && (
              <HealthMetric label="Sobrecarga" value={`${overloadedMembers.length} membros`} tone="warning" />
            )}
            {unassignedStages.length > 0 && (
              <HealthMetric label="Etapas sem líder" value={String(unassignedStages.length)} tone="risk" />
            )}
            {overloadedMembers.length === 0 && unassignedStages.length === 0 && (
              <div className="flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                <p className="text-[11px] text-black-haze-400">Sem alertas de carga</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══════════ GRID: Activity + Financial ═══════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4">
        {/* ── 7. RECENT ACTIVITY ── */}
        <div className="surface-stream" style={{ borderRadius: 12 }}>
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-black-haze-400" />
              <h2 className="text-[13px] font-semibold text-foreground">Atividade Recente</h2>
            </div>
            <Link
              to="/internal/timeline"
              className="text-[10px] font-semibold text-black-haze-400 hover:text-foreground transition-colors flex items-center gap-1 group"
            >
              Ver tudo <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          {recentUpdates.length === 0 ? (
            <div className="px-5 py-6 text-center">
              <p className="text-[12px] text-black-haze-400">Nenhuma atividade registrada</p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {recentUpdates.map(u => (
                <div key={u.id} className="flex items-start gap-3 px-5 py-2.5">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-foreground truncate">{u.title}</p>
                    <p className="text-[10.5px] text-black-haze-400 mt-0.5">
                      {projectMap.get(u.projectId) || 'Projeto'}
                    </p>
                  </div>
                  <span className="text-[10px] text-black-haze-300 font-mono-data tabular-nums shrink-0 pt-0.5">
                    {relativeTime(u.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── 8. FINANCIAL SUMMARY ── */}
        <div className="surface-support" style={{ borderRadius: 12 }}>
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-black-haze-400" />
              <h2 className="text-[13px] font-semibold text-foreground">Resumo Financeiro</h2>
            </div>
            <Link
              to="/internal/costs"
              className="text-[10px] font-semibold text-black-haze-400 hover:text-foreground transition-colors"
            >
              Detalhes →
            </Link>
          </div>
          <div className="px-5 py-4 space-y-4">
            {/* Budget vs Spent */}
            <div>
              <div className="flex items-baseline justify-between mb-1">
                <p className="text-[10px] uppercase tracking-wider font-bold text-black-haze-400">Orçamento</p>
                <p className="text-[11px] font-mono-data font-semibold text-foreground">{formatCurrency(totalBudget)}</p>
              </div>
              <div className="flex items-baseline justify-between mb-2">
                <p className="text-[10px] uppercase tracking-wider font-bold text-black-haze-400">Realizado</p>
                <p className={`text-[11px] font-mono-data font-semibold ${totalSpent > totalBudget ? 'text-destructive' : 'text-foreground'}`}>
                  {formatCurrency(totalSpent)}
                </p>
              </div>
              <div className="h-[5px] bg-black-haze-200 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0}%`,
                    background: totalSpent > totalBudget ? 'hsl(var(--destructive))' : 'hsl(var(--navy))',
                  }}
                />
              </div>
              <p className="text-[10px] text-black-haze-400 mt-1 font-mono-data">
                {totalBudget > 0 ? `${Math.round((totalSpent / totalBudget) * 100)}% consumido` : 'Sem orçamento'}
              </p>
            </div>

            {/* Pending costs */}
            {pendingCosts.length > 0 && (
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                <div>
                  <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    {pendingCosts.length} custos pendentes
                  </p>
                  <p className="text-[10px] text-black-haze-400 font-mono-data">
                    {formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0))}
                  </p>
                </div>
                <Link
                  to="/internal/costs"
                  className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  Aprovar →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Small metric row ── */
function HealthMetric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'positive' | 'warning' | 'risk';
}) {
  const valueColor = tone === 'risk'
    ? 'text-destructive'
    : tone === 'warning'
    ? 'text-amber-600 dark:text-amber-400'
    : tone === 'positive'
    ? 'text-emerald-600 dark:text-emerald-400'
    : 'text-foreground';

  const dotColor = tone === 'risk'
    ? 'bg-destructive'
    : tone === 'warning'
    ? 'bg-amber-500'
    : tone === 'positive'
    ? 'bg-emerald-500'
    : 'bg-muted-foreground/30';

  return (
    <div className="flex items-center justify-between py-0.5">
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
        <p className="text-[11.5px] text-muted-foreground">{label}</p>
      </div>
      <p className={`text-[12px] font-semibold font-mono-data ${valueColor}`}>{value}</p>
    </div>
  );
}

export default InternalDashboard;
