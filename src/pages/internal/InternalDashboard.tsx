import { differenceInDays, format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProjectStages, getProjectSpent } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getTeamMembers } from '@/stores/teamStore';
import { getClient } from '@/stores/clientStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { EmptyState } from '@/components/EmptyState';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { usePresence } from '@/hooks/usePresence';
import { relativeTime } from '@/lib/relativeTime';
import type { Project, Stage } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  ArrowRight, AlertTriangle, Calendar, ChevronRight, LayoutGrid,
  Activity, Users, DollarSign, TrendingUp, Target, Zap, CheckCircle2,
  Briefcase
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

/* ── Priority Badge ── */
function PriorityBadge({ priority }: { priority: Priority }) {
  if (priority === 'risk') {
    return <Badge variant="destructive" className="text-[9px] font-bold uppercase tracking-wider">Risco</Badge>;
  }
  if (priority === 'attention') {
    return <Badge className="text-[9px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/15">Atenção</Badge>;
  }
  return <Badge variant="secondary" className="text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">OK</Badge>;
}

/* ── Section Header ── */
function SectionHeader({ icon: Icon, title, action }: { icon: React.ElementType; title: string; action?: React.ReactNode }) {
  return (
    <CardHeader className="px-5 py-3 flex-row items-center justify-between space-y-0">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <CardTitle className="text-[13px] font-semibold">{title}</CardTitle>
      </div>
      {action}
    </CardHeader>
  );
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

  const scheduledCalls = calls.filter(c => c.status === 'scheduled');
  const todayCalls = scheduledCalls.filter(c => isToday(new Date(c.date)));
  const upcomingCalls = scheduledCalls
    .filter(c => !isToday(new Date(c.date)) && new Date(c.date) > today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  // Attention items
  const attentionItems: { label: string; context: string; href: string; type: 'risk' | 'warning' | 'action' }[] = [];

  riskProjects.forEach(p => {
    attentionItems.push({ label: `${p.name} em risco`, context: 'Requer ação imediata', href: `/internal/projects/${p.id}`, type: 'risk' });
  });

  const overdueProjects = enrichedProjects.filter(p => p.daysLeft < 0);
  overdueProjects.forEach(p => {
    if (!riskProjects.find(r => r.id === p.id)) {
      attentionItems.push({ label: `${p.name} — prazo ultrapassado`, context: `${Math.abs(p.daysLeft)} dias de atraso`, href: `/internal/projects/${p.id}`, type: 'risk' });
    }
  });

  if (pendingCosts.length > 0) {
    attentionItems.push({ label: `${pendingCosts.length} custos aguardando aprovação`, context: formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0)), href: '/internal/costs', type: 'warning' });
  }

  const noStages = activeProjects.filter(p => getProjectStages(p.id).length === 0);
  noStages.forEach(p => {
    attentionItems.push({ label: `${p.name} sem etapas definidas`, context: 'Cronograma não configurado', href: `/internal/projects/${p.id}`, type: 'action' });
  });

  // Team load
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

  const recentUpdates = [...updates]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const projectMap = new Map(projects.map(p => [p.id, p.name]));
  const budgetPercent = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0;

  return (
    <div className="p-5 md:p-7 space-y-5">

      {/* ═══════════ 1. HERO ═══════════ */}
      <Card>
        <CardContent className="px-6 py-5 md:px-8 md:py-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground mb-1">
            {format(today, "EEEE, dd 'de' MMMM", { locale: ptBR })}
          </p>
          <h1 className="text-[26px] font-semibold text-foreground tracking-tight leading-tight">
            {getGreeting()}, {firstName}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3">
            <Badge variant="secondary" className="gap-1.5 font-normal text-[11px]">
              <Briefcase className="h-3 w-3" />
              <strong className="font-semibold">{activeProjects.length}</strong> obras ativas
            </Badge>
            {needsAttention.length > 0 && (
              <Badge className="gap-1.5 font-normal text-[11px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/15">
                <AlertTriangle className="h-3 w-3" />
                <strong className="font-semibold">{needsAttention.length}</strong> exigem atenção
              </Badge>
            )}
            {todayCalls.length > 0 && (
              <Badge variant="secondary" className="gap-1.5 font-normal text-[11px]">
                <Calendar className="h-3 w-3" />
                <strong className="font-semibold">{todayCalls.length}</strong> compromisso{todayCalls.length !== 1 ? 's' : ''} hoje
              </Badge>
            )}
            {onlineUsers.size > 0 && (
              <Badge variant="secondary" className="gap-1.5 font-normal text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <strong className="font-semibold">{onlineUsers.size}</strong> online
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ═══════════ 2. ATTENTION TODAY ═══════════ */}
      {attentionItems.length > 0 ? (
        <Card>
          <SectionHeader
            icon={Zap}
            title="Atenção Hoje"
            action={
              <Badge variant="outline" className="text-[10px] font-semibold">
                {attentionItems.length} {attentionItems.length === 1 ? 'item' : 'itens'}
              </Badge>
            }
          />
          <Separator />
          <CardContent className="p-0">
            {attentionItems.slice(0, 5).map((item, i) => (
              <Link
                key={i}
                to={item.href}
                className="group flex items-center gap-3.5 px-5 py-3 hover:bg-accent/50 transition-colors border-b border-border/40 last:border-b-0"
              >
                <div className={`w-2 h-2 rounded-full shrink-0 ${
                  item.type === 'risk' ? 'bg-destructive' : item.type === 'warning' ? 'bg-amber-500' : 'bg-primary'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-foreground truncate">{item.label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{item.context}</p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors shrink-0" />
              </Link>
            ))}
          </CardContent>
        </Card>
      ) : (
        <div className="flex items-center gap-2.5 px-2 py-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <p className="text-[12.5px] text-muted-foreground font-medium">
            Nenhum item crítico hoje — operação sob controle
          </p>
        </div>
      )}

      {/* ═══════════ 3. OBRAS QUE EXIGEM AÇÃO ═══════════ */}
      <Card>
        <SectionHeader
          icon={Target}
          title="Obras que Exigem Ação"
          action={
            <Link
              to="/internal/projects"
              className="text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group"
            >
              Todos os projetos
              <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          }
        />
        <Separator />
        <CardContent className="p-0">
          {enrichedProjects.slice(0, 6).map((p) => (
            <Link
              key={p.id}
              to={`/internal/projects/${p.id}`}
              className="group flex items-center gap-4 px-5 py-3.5 hover:bg-accent/40 transition-colors border-b border-border/30 last:border-b-0"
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
                  <PriorityBadge priority={p.priority} />
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">{p.client?.company}</p>
              </div>

              {/* Progress */}
              <div className="w-20 shrink-0 hidden md:block">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold font-mono-data text-foreground">{p.progress}%</span>
                </div>
                <Progress value={p.progress} className="h-[4px]" />
              </div>

              {/* Next step */}
              <div className="hidden lg:block min-w-0 max-w-[180px]">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Próximo</p>
                <p className="text-[11px] text-foreground font-medium truncate">{p.nextStep}</p>
              </div>

              {/* Deadline */}
              <div className="hidden xl:block text-right shrink-0">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Prazo</p>
                <p className={`text-[11px] font-semibold font-mono-data ${
                  p.daysLeft < 0 ? 'text-destructive' : p.daysLeft < 14 ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'
                }`}>
                  {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d atraso` : `${p.daysLeft}d`}
                </p>
              </div>

              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-foreground transition-all group-hover:translate-x-0.5 shrink-0" />
            </Link>
          ))}
        </CardContent>
      </Card>

      {/* ═══════════ GRID: Agenda + Health + Team ═══════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* ── 4. OPERATIONAL AGENDA ── */}
        <Card>
          <SectionHeader icon={Calendar} title="Agenda Operacional" />
          <Separator />
          <CardContent className="px-5 py-3 space-y-2.5">
            {todayCalls.length > 0 && (
              <div>
                <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground mb-1.5">Hoje</p>
                {todayCalls.map(c => (
                  <div key={c.id} className="flex items-center gap-2 py-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <p className="text-[12px] font-medium text-foreground truncate flex-1">{c.title}</p>
                    <Badge variant="outline" className="text-[10px] font-mono-data px-1.5 py-0">
                      {format(new Date(c.date), 'HH:mm')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            {upcomingCalls.length > 0 && (
              <div>
                <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground mb-1.5">Próximos</p>
                {upcomingCalls.map(c => (
                  <div key={c.id} className="flex items-center gap-2 py-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30 shrink-0" />
                    <p className="text-[12px] text-foreground truncate flex-1">{c.title}</p>
                    <Badge variant="outline" className="text-[10px] font-mono-data px-1.5 py-0">
                      {format(new Date(c.date), "dd MMM", { locale: ptBR })}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            {todayCalls.length === 0 && upcomingCalls.length === 0 && (
              <p className="text-[12px] text-muted-foreground py-3 text-center">Nenhum compromisso agendado</p>
            )}
          </CardContent>
        </Card>

        {/* ── 5. OPERATIONS HEALTH ── */}
        <Card>
          <SectionHeader icon={TrendingUp} title="Saúde Operacional" />
          <Separator />
          <CardContent className="px-5 py-4 space-y-3">
            <HealthMetric label="Obras ativas" value={String(activeProjects.length)} />
            <HealthMetric label="No prazo" value={String(onTimeCount)} tone="positive" />
            <HealthMetric label="Atenção" value={String(belowExpected)} tone={belowExpected > 0 ? 'warning' : 'positive'} />
            <HealthMetric label="Em risco" value={String(riskProjects.length)} tone={riskProjects.length > 0 ? 'risk' : 'positive'} />
            <HealthMetric label="Progresso médio" value={`${Math.round(avgProgress)}%`} />
            {pendingCosts.length > 0 && (
              <HealthMetric label="Bloqueio financeiro" value={`${pendingCosts.length} pendentes`} tone="warning" />
            )}
          </CardContent>
        </Card>

        {/* ── 6. TEAM & LOAD ── */}
        <Card>
          <SectionHeader
            icon={Users}
            title="Equipe"
            action={
              <Link to="/internal/team" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors">
                Gerenciar →
              </Link>
            }
          />
          <Separator />
          <CardContent className="px-5 py-4 space-y-3">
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
                <p className="text-[11px] text-muted-foreground">Sem alertas de carga</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ═══════════ GRID: Activity + Financial ═══════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4">

        {/* ── 7. RECENT ACTIVITY ── */}
        <Card>
          <SectionHeader
            icon={Activity}
            title="Atividade Recente"
            action={
              <Link
                to="/internal/timeline"
                className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group"
              >
                Ver tudo <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <Separator />
          <CardContent className="p-0">
            {recentUpdates.length === 0 ? (
              <div className="px-5 py-6 text-center">
                <p className="text-[12px] text-muted-foreground">Nenhuma atividade registrada</p>
              </div>
            ) : (
              recentUpdates.map((u, i) => (
                <div key={u.id} className={`flex items-start gap-3 px-5 py-2.5 ${i < recentUpdates.length - 1 ? 'border-b border-border/30' : ''}`}>
                  <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-foreground truncate">{u.title}</p>
                    <p className="text-[10.5px] text-muted-foreground mt-0.5">
                      {projectMap.get(u.projectId) || 'Projeto'}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-mono-data px-1.5 py-0 shrink-0 mt-0.5">
                    {relativeTime(u.createdAt)}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* ── 8. FINANCIAL SUMMARY ── */}
        <Card>
          <SectionHeader
            icon={DollarSign}
            title="Resumo Financeiro"
            action={
              <Link to="/internal/costs" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors">
                Detalhes →
              </Link>
            }
          />
          <Separator />
          <CardContent className="px-5 py-4 space-y-4">
            <div>
              <div className="flex items-baseline justify-between mb-1">
                <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Orçamento</p>
                <p className="text-[11px] font-mono-data font-semibold text-foreground">{formatCurrency(totalBudget)}</p>
              </div>
              <div className="flex items-baseline justify-between mb-2">
                <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Realizado</p>
                <p className={`text-[11px] font-mono-data font-semibold ${totalSpent > totalBudget ? 'text-destructive' : 'text-foreground'}`}>
                  {formatCurrency(totalSpent)}
                </p>
              </div>
              <Progress
                value={budgetPercent}
                className={`h-[5px] ${totalSpent > totalBudget ? '[&>div]:bg-destructive' : '[&>div]:bg-primary'}`}
              />
              <p className="text-[10px] text-muted-foreground mt-1.5 font-mono-data">
                {totalBudget > 0 ? `${budgetPercent}% consumido` : 'Sem orçamento'}
              </p>
            </div>

            {pendingCosts.length > 0 && (
              <Card className="border-amber-500/15 bg-amber-500/5">
                <CardContent className="flex items-center justify-between px-3 py-2.5">
                  <div>
                    <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      {pendingCosts.length} custos pendentes
                    </p>
                    <p className="text-[10px] text-muted-foreground font-mono-data">
                      {formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0))}
                    </p>
                  </div>
                  <Link
                    to="/internal/costs"
                    className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                  >
                    Aprovar →
                  </Link>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

/* ── Health Metric Row ── */
function HealthMetric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'positive' | 'warning' | 'risk';
}) {
  const toneConfig = {
    risk: { text: 'text-destructive', badge: 'bg-destructive/10 text-destructive border-destructive/20' },
    warning: { text: 'text-amber-600 dark:text-amber-400', badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' },
    positive: { text: 'text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
  };

  const config = tone ? toneConfig[tone] : null;

  return (
    <div className="flex items-center justify-between py-0.5">
      <p className="text-[11.5px] text-muted-foreground">{label}</p>
      {config ? (
        <Badge className={`text-[10px] font-semibold font-mono-data px-1.5 py-0 ${config.badge}`}>
          {value}
        </Badge>
      ) : (
        <span className="text-[12px] font-semibold font-mono-data text-foreground">{value}</span>
      )}
    </div>
  );
}

export default InternalDashboard;
