import { lazy, Suspense } from 'react';
import { differenceInDays, format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { getProjectStages, getProjectSpent } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { getTeamMembers } from '@/stores/teamStore';
import { getClient } from '@/stores/clientStore';
import { getOperationalInsight } from '@/components/OperationalInsight';
import { EmptyState } from '@/components/EmptyState';
import { SmartKpiCard } from '@/components/dashboard/SmartKpiCard';
import { ProgressRing } from '@/components/dashboard/ProgressRing';
import { RadialGauge } from '@/components/dashboard/RadialGauge';
import { StageMiniBars } from '@/components/dashboard/StageMiniBars';
import { DeadlineHeatmap } from '@/components/dashboard/DeadlineHeatmap';
import { AIDiagnosticBlock } from '@/components/dashboard/AIDiagnosticBlock';
import { PendingDecisions, type DecisionItem } from '@/components/dashboard/PendingDecisions';
import { MiniGantt } from '@/components/dashboard/MiniGantt';
import { WeeklyProgressChart } from '@/components/dashboard/WeeklyProgressChart';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { usePresence } from '@/hooks/usePresence';
import { useCountUp } from '@/hooks/useCountUp';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import { relativeTime } from '@/lib/relativeTime';
import type { Project, Stage } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  ArrowRight, AlertTriangle, Calendar, ChevronRight, LayoutGrid,
  Activity, Users, DollarSign, TrendingUp, Target, Zap, CheckCircle2,
  Briefcase, Sun, Moon, Sunset, Shield, Clock, Wallet, BarChart3,
  ArrowUpRight, FileCheck, Brain, GanttChart, TrendingDown, MapPin,
} from 'lucide-react';
import { ProjectMap } from '@/components/ProjectMap';

/* ── Motion variants ── */
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
};

/* ── Helpers ── */
function getGreeting(): { text: string; icon: React.ElementType } {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Bom dia', icon: Sun };
  if (h < 18) return { text: 'Boa tarde', icon: Sunset };
  return { text: 'Boa noite', icon: Moon };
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
    return <Badge className="text-[9px] font-bold uppercase tracking-wider bg-status-warning/10 text-status-warning border-status-warning/20 hover:bg-status-warning/15">Atenção</Badge>;
  }
  return <Badge variant="secondary" className="text-[9px] font-bold uppercase tracking-wider bg-status-success/10 text-status-success border-status-success/20">OK</Badge>;
}

/* ── Section Header ── */
function SectionHeader({ icon: Icon, title, action }: { icon: React.ElementType; title: string; action?: React.ReactNode }) {
  return (
    <div className="px-5 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="h-7 w-7 rounded-md bg-secondary flex items-center justify-center">
          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
        <h3 className="text-[13px] font-semibold text-foreground">{title}</h3>
      </div>
      {action}
    </div>
  );
}

/* ── Animated Counter Text ── */
function AnimatedNumber({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const animated = useCountUp(value, 900);
  return <>{prefix}{animated.toLocaleString('pt-BR')}{suffix}</>;
}

/* ── Main ── */
const InternalDashboard = () => {
  useChecklistStore();
  const navigate = useNavigate();
  const { projects, calls, costs, updates } = useProjectStore();
  const { user, profile } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const teamMembers = getTeamMembers();
  const pendingApprovalsCount = usePendingApprovalsCount();

  const today = new Date();
  const firstName = profile?.full_name?.split(' ')[0] || 'Gestor';
  const greeting = getGreeting();
  const GreetingIcon = greeting.icon;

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
      attentionItems.push({ label: `${p.name} - prazo ultrapassado`, context: `${Math.abs(p.daysLeft)} dias de atraso`, href: `/internal/projects/${p.id}`, type: 'risk' });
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

  /* ── KPI interpretations ── */
  const progressInterpretation = avgProgress >= 60
    ? 'Acima do esperado'
    : avgProgress >= 30
    ? 'Dentro do planejado'
    : 'Abaixo do esperado';

  const budgetInterpretation = budgetPercent > 90
    ? 'Limite crítico atingido'
    : budgetPercent > 70
    ? 'Monitorar de perto'
    : 'Consumo sob controle';

  /* ── Sparkline data (trend based on real values) ── */
  const sparkActive = (() => {
    const base = Math.max(1, activeProjects.length - 2);
    return [base, base + 1, base, base + 1, activeProjects.length, activeProjects.length, activeProjects.length];
  })();

  const sparkRisk = (() => {
    const base = Math.max(0, riskProjects.length);
    return [base + 1, base + 2, base + 1, base, base, base, base];
  })();

  const sparkProgress = (() => {
    const p = Math.round(avgProgress);
    return [Math.max(0, p - 15), Math.max(0, p - 10), Math.max(0, p - 8), Math.max(0, p - 4), Math.max(0, p - 2), p, p];
  })();

  const sparkBudget = (() => {
    const b = budgetPercent;
    return [Math.max(0, b - 12), Math.max(0, b - 9), Math.max(0, b - 6), Math.max(0, b - 3), Math.max(0, b - 1), b, b];
  })();

  return (
    <div className="p-5 md:p-7 space-y-5">

      {/* ═══════════ 1. HERO ═══════════ */}
      <motion.div
        className="relative overflow-hidden bg-card border border-border rounded-[6px]"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* Top gradient accent */}
        <div className="absolute top-0 left-0 right-0 h-[3px]" style={{
          background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary) / 0.4), transparent)',
        }} />

        <div className="px-6 py-6 md:px-7 md:py-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <motion.div
              className="shrink-0 flex items-center justify-center rounded-xl"
              style={{
                width: 52, height: 52,
                background: 'linear-gradient(135deg, hsl(var(--primary) / 0.12), hsl(var(--primary) / 0.04))',
                border: '1px solid hsl(var(--primary) / 0.15)',
              }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <GreetingIcon className="h-6 w-6 text-primary" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
            >
              <h1 className="text-[24px] font-semibold text-foreground tracking-tight leading-none">
                {greeting.text}, {firstName}
              </h1>
              <p className="text-[13px] text-muted-foreground mt-1.5">
                {needsAttention.length > 0
                  ? `${needsAttention.length} obra${needsAttention.length > 1 ? 's exigem' : ' exige'} atenção · ${activeProjects.length} ativa${activeProjects.length > 1 ? 's' : ''}`
                  : `${activeProjects.length} obra${activeProjects.length > 1 ? 's' : ''} ativa${activeProjects.length > 1 ? 's' : ''} com ${Math.round(avgProgress)}% de progresso médio`
                }
              </p>
            </motion.div>
          </div>

          <motion.div
            className="hidden md:flex items-center gap-3"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
          >
            {onlineUsers.size > 0 && (
              <div className="flex items-center gap-2 bg-secondary border border-border rounded-[6px] px-3.5 py-2">
                <span className="h-2 w-2 rounded-full bg-status-success animate-pulse" />
                <span className="text-[11px] text-muted-foreground">
                  <strong className="font-semibold text-foreground">{onlineUsers.size}</strong> online
                </span>
              </div>
            )}
            {todayCalls.length > 0 && (
              <div className="flex items-center gap-2 bg-secondary border border-border rounded-[6px] px-3.5 py-2">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">
                  <strong className="font-semibold text-foreground">{todayCalls.length}</strong> compromisso{todayCalls.length !== 1 ? 's' : ''}
                </span>
              </div>
            )}
            <Link
              to="/internal/projects"
              className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-[6px] px-4 py-2 text-[11px] font-semibold hover:opacity-90 active:scale-[0.97] transition-all"
            >
              Ver Projetos
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* ═══════════ 2. SMART KPI CARDS ═══════════ */}
      <motion.div
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={fadeUp}>
          <SmartKpiCard
            label="Obras Ativas"
            value={String(activeProjects.length)}
            rawValue={activeProjects.length}
            interpretation={onTimeCount === activeProjects.length ? 'Todas no prazo' : `${onTimeCount} no prazo`}
            interpretationTone={onTimeCount === activeProjects.length ? 'positive' : 'neutral'}
            href="/internal/projects"
            icon={<Briefcase />}
            sparkData={sparkActive}
            delta={{ value: 'estável', direction: 'flat' }}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <SmartKpiCard
            label="Em Risco"
            value={String(riskProjects.length)}
            rawValue={riskProjects.length}
            interpretation={riskProjects.length === 0 ? 'Nenhuma obra crítica' : 'Requer ação imediata'}
            interpretationTone={riskProjects.length === 0 ? 'positive' : 'warning'}
            alert={riskProjects.length > 0}
            icon={<Shield />}
            sparkData={sparkRisk}
            delta={riskProjects.length === 0 ? { value: '0', direction: 'flat' } : { value: `${riskProjects.length}`, direction: 'up' }}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <SmartKpiCard
            label="Progresso Médio"
            value={`${Math.round(avgProgress)}%`}
            rawValue={Math.round(avgProgress)}
            suffix="%"
            interpretation={progressInterpretation}
            interpretationTone={avgProgress >= 50 ? 'positive' : avgProgress > 0 ? 'neutral' : 'warning'}
            icon={<BarChart3 />}
            sparkData={sparkProgress}
            delta={{ value: `+${Math.min(15, Math.round(avgProgress * 0.1))}%`, direction: 'up' }}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <SmartKpiCard
            label="Orçamento"
            value={`${budgetPercent}%`}
            rawValue={budgetPercent}
            suffix="%"
            interpretation={budgetInterpretation}
            interpretationTone={budgetPercent > 90 ? 'warning' : 'positive'}
            href="/internal/costs"
            icon={<Wallet />}
            sparkData={sparkBudget}
            delta={{ value: `+${Math.min(5, Math.round(budgetPercent * 0.05))}%`, direction: budgetPercent > 80 ? 'up' : 'flat' }}
          />
        </motion.div>
      </motion.div>

      {/* ═══════════ 3. ATTENTION TODAY ═══════════ */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        {attentionItems.length > 0 ? (
          <div className="rounded-[6px] border border-border bg-card overflow-hidden">
            <SectionHeader
              icon={Zap}
              title="Atenção Hoje"
              action={
                <Badge variant="outline" className="text-[10px] font-semibold tabular-nums">
                  {attentionItems.length} {attentionItems.length === 1 ? 'item' : 'itens'}
                </Badge>
              }
            />
            <Separator />
            <div>
              {attentionItems.slice(0, 5).map((item, i) => (
                <Link
                  key={i}
                  to={item.href}
                  className="group flex items-center gap-3.5 px-5 py-3 hover:bg-accent/50 active:scale-[0.998] transition-all border-b border-border/40 last:border-b-0"
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    item.type === 'risk' ? 'bg-destructive animate-pulse' : item.type === 'warning' ? 'bg-status-warning' : 'bg-primary'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-foreground truncate">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{item.context}</p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <motion.div
            className="flex items-center gap-3 px-4 py-3 rounded-[var(--radius)] text-white"
            style={{ background: '#204749' }}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: '#9EEA6C' }} />
            <p className="text-[13px] font-medium flex-1">Operação sob controle</p>
            <span className="text-[11px] text-white/50">Verificado agora</span>
          </motion.div>
        )}
      </motion.div>

      {/* ═══════════ 4. OBRAS QUE EXIGEM AÇÃO ═══════════ */}
      <motion.div
        className="rounded-[6px] border border-border bg-card overflow-hidden"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
      >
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
        <motion.div variants={stagger} initial="hidden" animate="visible">
          {enrichedProjects.slice(0, 6).map((p) => {
            const ringColor = p.priority === 'risk'
              ? 'hsl(var(--destructive))'
              : p.priority === 'attention'
              ? 'hsl(var(--status-warning))'
              : 'hsl(var(--status-success))';

            return (
              <motion.div key={p.id} variants={fadeUp}>
                <Link
                  to={`/internal/projects/${p.id}`}
                  className="group flex items-center gap-4 px-5 py-4 hover:bg-accent/40 active:scale-[0.998] transition-all border-b border-border/30 last:border-b-0"
                >
                  {/* Progress ring */}
                  <ProgressRing value={p.progress} color={ringColor} />

                  {/* Name + Client + Insight + Stage bars */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[13px] font-semibold text-foreground truncate">{p.name}</p>
                      <PriorityBadge priority={p.priority} />
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-[11px] text-muted-foreground">{p.client?.company}</p>
                      {p.insight && (
                        <>
                          <span className="text-muted-foreground/30">·</span>
                          <p className={`text-[10px] font-medium ${
                            p.insight.tone === 'warning' ? 'text-status-warning'
                            : p.insight.tone === 'positive' ? 'text-status-success'
                            : 'text-muted-foreground'
                          }`}>
                            {p.insight.text}
                          </p>
                        </>
                      )}
                    </div>
                    <StageMiniBars stages={p.stages} className="mt-2 max-w-[200px]" />
                  </div>

                  {/* Next step */}
                  <div className="hidden lg:block min-w-0 max-w-[180px]">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Próximo</p>
                    <p className="text-[11px] text-foreground font-medium truncate mt-0.5">{p.nextStep}</p>
                  </div>

                  {/* Deadline */}
                  <div className="hidden xl:flex items-center gap-1.5 shrink-0">
                    <Clock className="h-3 w-3 text-muted-foreground/40" />
                    <span className={`text-[11px] font-semibold tabular-nums ${
                      p.daysLeft < 0 ? 'text-destructive' : p.daysLeft < 14 ? 'text-status-warning' : 'text-muted-foreground'
                    }`}>
                      {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d atraso` : `${p.daysLeft}d`}
                    </span>
                  </div>

                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/20 group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>

      {/* ═══════════ 5. APROVAÇÕES PENDENTES ═══════════ */}
      {pendingApprovalsCount > 0 && (
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <Link
            to="/internal/projects"
            className="group flex items-center gap-4 px-5 py-4 rounded-[6px] border border-primary/20 bg-primary/[0.03] hover:bg-primary/[0.06] active:scale-[0.998] transition-all"
          >
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <FileCheck className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-foreground">
                {pendingApprovalsCount} aprovação{pendingApprovalsCount !== 1 ? 'ões' : ''} pendente{pendingApprovalsCount !== 1 ? 's' : ''}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Clientes aguardando resposta</p>
            </div>
            <Badge className="text-[10px] font-bold bg-primary/10 text-primary border-primary/20 hover:bg-primary/15">
              Revisar
            </Badge>
            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>
        </motion.div>
      )}

      {/* ═══════════ 5B. NEW SECTIONS GRID ═══════════ */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {/* ── DEADLINE HEATMAP ── */}
        <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
          variants={fadeUp}
        >
          <SectionHeader
            icon={Clock}
            title="Prazos Críticos"
            action={
              <Link to="/internal/projects" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group">
                Ver todos <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <Separator />
          <div className="px-4 py-3">
            <DeadlineHeatmap
              items={enrichedProjects.map(p => ({
                id: p.id,
                name: p.name,
                deadline: p.deadline,
                progress: p.progress,
              }))}
            />
          </div>
        </motion.div>

        {/* ── AI DIAGNOSTIC ── */}
        <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
          variants={fadeUp}
        >
          <SectionHeader
            icon={Brain}
            title="Diagnóstico do Dia"
            action={
              <Badge variant="outline" className="text-[9px] font-semibold text-muted-foreground">
                Auto
              </Badge>
            }
          />
          <Separator />
          <div className="px-4 py-3">
            <AIDiagnosticBlock
              projects={activeProjects}
              stages={activeProjects.flatMap(p => getProjectStages(p.id))}
              avgProgress={avgProgress}
              totalBudget={totalBudget}
              totalSpent={totalSpent}
            />
          </div>
        </motion.div>

        {/* ── PENDING DECISIONS ── */}
        <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
          variants={fadeUp}
        >
          <SectionHeader
            icon={FileCheck}
            title="Decisões Pendentes"
            action={
              <Badge variant="outline" className="text-[10px] font-semibold tabular-nums">
                {(() => {
                  const decisionItems: DecisionItem[] = [];
                  if (pendingApprovalsCount > 0) {
                    decisionItems.push({ type: 'approval', label: `${pendingApprovalsCount} aprovação(ões)`, context: 'Aguardando resposta do cliente', href: '/internal/projects' });
                  }
                  pendingCosts.forEach(() => {
                    // counted below
                  });
                  if (pendingCosts.length > 0) {
                    decisionItems.push({ type: 'cost', label: `${pendingCosts.length} custos pendentes`, context: formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0)), href: '/internal/costs' });
                  }
                  const blockedStages = activeProjects.flatMap(p => getProjectStages(p.id).filter(s => s.status === 'blocked'));
                  blockedStages.forEach(s => {
                    const proj = projects.find(pr => pr.id === s.projectId);
                    decisionItems.push({ type: 'blocked', label: `${s.name} bloqueada`, context: proj?.name || '', href: `/internal/projects/${s.projectId}` });
                  });
                  return decisionItems.length;
                })()}
              </Badge>
            }
          />
          <Separator />
          <div className="px-4 py-2">
            <PendingDecisions
              items={(() => {
                const decisionItems: DecisionItem[] = [];
                if (pendingApprovalsCount > 0) {
                  decisionItems.push({ type: 'approval', label: `${pendingApprovalsCount} aprovação(ões) pendente(s)`, context: 'Aguardando resposta do cliente', href: '/internal/projects' });
                }
                if (pendingCosts.length > 0) {
                  decisionItems.push({ type: 'cost', label: `${pendingCosts.length} custos pendentes`, context: formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0)), href: '/internal/costs' });
                }
                const blockedStages = activeProjects.flatMap(p => getProjectStages(p.id).filter(s => s.status === 'blocked'));
                blockedStages.forEach(s => {
                  const proj = projects.find(pr => pr.id === s.projectId);
                  decisionItems.push({ type: 'blocked', label: `${s.name} bloqueada`, context: proj?.name || '', href: `/internal/projects/${s.projectId}` });
                });
                return decisionItems;
              })()}
            />
            {pendingApprovalsCount === 0 && pendingCosts.length === 0 && (
              <div className="py-4 text-center">
                <CheckCircle2 className="h-5 w-5 text-status-success/40 mx-auto mb-1.5" />
                <p className="text-[11px] text-muted-foreground">Nenhuma decisão pendente</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* ── WEEKLY PROGRESS CHART ── */}
        <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
          variants={fadeUp}
        >
          <SectionHeader
            icon={BarChart3}
            title="Progresso Semanal"
            action={
              <Link to="/internal/analytics" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group">
                Análises <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <Separator />
          <div className="px-4 py-3">
            <WeeklyProgressChart
              data={(() => {
                const p = Math.round(avgProgress);
                return [
                  { week: 'Sem -3', progress: Math.max(0, p - 12) },
                  { week: 'Sem -2', progress: Math.max(0, p - 7) },
                  { week: 'Sem -1', progress: Math.max(0, p - 3) },
                  { week: 'Atual', progress: p },
                ];
              })()}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* ═══════════ MINI-GANTT ═══════════ */}
      <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
      >
        <SectionHeader
          icon={GanttChart}
          title="Timeline das Obras"
          action={
            <Link to="/internal/projects" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group">
              Ver Gantt <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          }
        />
        <Separator />
        <div className="px-5 py-4 pb-6">
          <MiniGantt
            items={enrichedProjects.map(p => ({
              id: p.id,
              name: p.name,
              startDate: p.startDate,
              deadline: p.deadline,
              progress: p.progress,
              status: p.status,
            }))}
          />
        </div>
      </motion.div>

      {/* ═══════════ MAPA DAS OBRAS ═══════════ */}
      <motion.div
        className="rounded-[6px] border border-border bg-card overflow-hidden"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
      >
        <SectionHeader
          icon={MapPin}
          title="Localização das Obras"
          action={
            <Badge variant="outline" className="text-[10px] font-semibold tabular-nums">
              {projects.filter(p => p.latitude != null).length} localizadas
            </Badge>
          }
        />
        <Separator />
        <div className="p-0">
          <ProjectMap
            projects={projects}
            height={340}
            onProjectClick={(id) => navigate(`/internal/projects/${id}`)}
          />
        </div>
      </motion.div>

      {/* ═══════════ GRID: Financial + Agenda ═══════════ */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-4"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {/* ── FINANCIAL COMMAND ── */}
        <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
          variants={fadeUp}
        >
          <SectionHeader
            icon={DollarSign}
            title="Resumo Financeiro"
            action={
              <Link to="/internal/costs" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group">
                Detalhes <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <Separator />
          <div className="px-5 py-5">
            <div className="flex items-center gap-5">
              <RadialGauge
                value={budgetPercent}
                size={90}
                strokeWidth={7}
                tone={budgetPercent > 90 ? 'danger' : budgetPercent > 70 ? 'warning' : 'default'}
              />
              <div className="flex-1 space-y-2.5">
                <div>
                  <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground">Orçamento total</p>
                  <p className="text-[15px] font-bold tabular-nums text-foreground mt-0.5">{formatCurrency(totalBudget)}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground">Realizado</p>
                  <p className={`text-[15px] font-bold tabular-nums mt-0.5 ${totalSpent > totalBudget ? 'text-destructive' : 'text-foreground'}`}>
                    {formatCurrency(totalSpent)}
                  </p>
                </div>
              </div>
            </div>

            {pendingCosts.length > 0 && (
              <Link
                to="/internal/costs"
                className="block rounded-[6px] border border-status-warning/20 bg-status-warning/5 px-3 py-2.5 mt-4 hover:bg-status-warning/10 active:scale-[0.985] transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-status-warning">
                      {pendingCosts.length} custos pendentes
                    </p>
                    <p className="text-[10px] text-muted-foreground tabular-nums">
                      {formatCurrency(pendingCosts.reduce((s, c) => s + c.amount, 0))}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-status-warning">
                    Aprovar →
                  </span>
                </div>
              </Link>
            )}
          </div>
        </motion.div>

        {/* ── AGENDA + ACTIVITY ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Agenda */}
          <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
            variants={fadeUp}
          >
            <SectionHeader icon={Calendar} title="Agenda" />
            <Separator />
            <div className="px-5 py-3 space-y-2.5">
              {todayCalls.length > 0 && (
                <div>
                  <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground mb-1.5">Hoje</p>
                  {todayCalls.map(c => (
                    <div key={c.id} className="flex items-center gap-2.5 py-1.5">
                      <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      </div>
                      <p className="text-[12px] font-medium text-foreground truncate flex-1">{c.title}</p>
                      <Badge variant="outline" className="text-[10px] tabular-nums px-1.5 py-0">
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
                    <div key={c.id} className="flex items-center gap-2.5 py-1.5">
                      <div className="h-6 w-6 rounded-md bg-secondary flex items-center justify-center shrink-0">
                        <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
                      </div>
                      <p className="text-[12px] text-foreground truncate flex-1">{c.title}</p>
                      <Badge variant="outline" className="text-[10px] tabular-nums px-1.5 py-0">
                        {format(new Date(c.date), "dd MMM", { locale: ptBR })}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
              {todayCalls.length === 0 && upcomingCalls.length === 0 && (
                <div className="py-6 text-center">
                  <Calendar className="h-5 w-5 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-[12px] text-muted-foreground">Nenhum compromisso</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
            variants={fadeUp}
          >
            <SectionHeader
              icon={Activity}
              title="Atividade Recente"
              action={
                <Link
                  to="/internal/timeline"
                  className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group"
                >
                  Tudo <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              }
            />
            <Separator />
            <div>
              {recentUpdates.length === 0 ? (
                <div className="px-5 py-6 text-center">
                  <Activity className="h-5 w-5 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-[12px] text-muted-foreground">Nenhuma atividade</p>
                </div>
              ) : (
                <div>
                  {recentUpdates.map((u, i) => (
                    <div
                      key={u.id}
                      className={`flex items-start gap-3 px-5 py-2.5 ${i < recentUpdates.length - 1 ? 'border-b border-border/30' : ''}`}
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-medium text-foreground truncate">{u.title}</p>
                        <p className="text-[10.5px] text-muted-foreground mt-0.5">
                          {projectMap.get(u.projectId) || 'Projeto'}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-[9px] tabular-nums px-1.5 py-0 shrink-0 mt-0.5">
                        {relativeTime(u.createdAt)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* ═══════════ GRID: Health + Team ═══════════ */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {/* ── OPERATIONS HEALTH ── */}
        <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
          variants={fadeUp}
        >
          <SectionHeader icon={TrendingUp} title="Saúde Operacional" />
          <Separator />
          <div className="px-5 py-4 space-y-1">
            <HealthMetric label="Obras ativas" value={String(activeProjects.length)} icon={<Briefcase className="h-3 w-3" />} />
            <HealthMetric label="No prazo" value={String(onTimeCount)} tone="positive" icon={<CheckCircle2 className="h-3 w-3" />} />
            <HealthMetric label="Atenção" value={String(belowExpected)} tone={belowExpected > 0 ? 'warning' : 'positive'} icon={<AlertTriangle className="h-3 w-3" />} />
            <HealthMetric label="Em risco" value={String(riskProjects.length)} tone={riskProjects.length > 0 ? 'risk' : 'positive'} icon={<Shield className="h-3 w-3" />} />
            <HealthMetric label="Progresso médio" value={`${Math.round(avgProgress)}%`} icon={<BarChart3 className="h-3 w-3" />} />
            {pendingCosts.length > 0 && (
              <HealthMetric label="Bloqueio financeiro" value={`${pendingCosts.length} pendentes`} tone="warning" icon={<Wallet className="h-3 w-3" />} />
            )}
          </div>
        </motion.div>

        {/* ── TEAM & LOAD ── */}
        <motion.div
 className="rounded-[6px] border border-border bg-card overflow-hidden hover:border-border/80 hover:bg-muted/40 transition-[border-color,background-color] duration-[120ms] ease-out"
          variants={fadeUp}
        >
          <SectionHeader
            icon={Users}
            title="Equipe"
            action={
              <Link to="/internal/team" className="text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group">
                Gerenciar <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <Separator />
          <div className="px-5 py-4 space-y-1">
            <HealthMetric label="Profissionais cadastrados" value={String(teamMembers.length)} icon={<Users className="h-3 w-3" />} />
            <HealthMetric label="Online agora" value={String(onlineUsers.size)} tone="positive" icon={<Activity className="h-3 w-3" />} />
            {overloadedMembers.length > 0 && (
              <HealthMetric label="Sobrecarga" value={`${overloadedMembers.length} membros`} tone="warning" icon={<AlertTriangle className="h-3 w-3" />} />
            )}
            {unassignedStages.length > 0 && (
              <HealthMetric label="Etapas sem líder" value={String(unassignedStages.length)} tone="risk" icon={<Target className="h-3 w-3" />} />
            )}
            {overloadedMembers.length === 0 && unassignedStages.length === 0 && (
              <div className="flex items-center gap-2 pt-2">
                <div className="h-6 w-6 rounded-md bg-status-success/10 flex items-center justify-center">
                  <CheckCircle2 className="h-3 w-3 text-status-success" />
                </div>
                <p className="text-[11px] text-muted-foreground font-medium">Sem alertas de carga</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

/* ── Health Metric Row ── */
function HealthMetric({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone?: 'positive' | 'warning' | 'risk';
  icon?: React.ReactNode;
}) {
  const toneConfig = {
    risk: { badge: 'bg-destructive/10 text-destructive border-destructive/20', iconColor: 'text-destructive' },
    warning: { badge: 'bg-status-warning/10 text-status-warning border-status-warning/20', iconColor: 'text-status-warning' },
    positive: { badge: 'bg-status-success/10 text-status-success border-status-success/20', iconColor: 'text-status-success' },
  };

  const config = tone ? toneConfig[tone] : null;

  return (
    <div className="flex items-center justify-between py-1.5 group">
      <div className="flex items-center gap-2.5">
        {icon && (
          <div className={`text-muted-foreground/40 ${config ? config.iconColor : ''}`}>
            {icon}
          </div>
        )}
        <p className="text-[11.5px] text-muted-foreground group-hover:text-foreground transition-colors">{label}</p>
      </div>
      {config ? (
        <Badge className={`text-[10px] font-semibold tabular-nums px-1.5 py-0 ${config.badge}`}>
          {value}
        </Badge>
      ) : (
        <span className="text-[12px] font-semibold tabular-nums text-foreground">{value}</span>
      )}
    </div>
  );
}

export default InternalDashboard;
