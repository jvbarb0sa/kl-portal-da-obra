import { useState, useMemo } from 'react';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, RefreshCw, Brain, AlertTriangle, TrendingUp,
  ShieldAlert, Lightbulb, BarChart3, Clock,
  ArrowUpRight, ArrowDownRight, Minus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { formatCurrency } from '@/lib/utils';
import type { Project, Cost } from '@/types';
import { toast } from 'sonner';

/* ─── Types ─── */
interface ProjectDiag {
  nome: string;
  idp: number;
  idpStatus: 'adiantado' | 'no_prazo' | 'atrasado';
  idc: number;
  idcStatus: 'eficiente' | 'no_limite' | 'ineficiente';
  risco: 'baixo' | 'medio' | 'alto';
  analise: string;
  progressoFisico: string;
  orcamentoConsumido: string;
}

interface AlertaCritico {
  titulo: string;
  descricao: string;
  projeto: string;
}

interface Recomendacao {
  acao: string;
  prazo: string;
  prioridade: 'alta' | 'media' | 'baixa';
}

interface Diagnostico {
  resumoExecutivo: string;
  projetos: ProjectDiag[];
  alertasCriticos: AlertaCritico[];
  recomendacoes: Recomendacao[];
  tendencias: string;
}

interface Props {
  projects: Project[];
  costs: Cost[];
  selectedProjectId: string;
}

/* ─── Payload builder ─── */
function buildPortfolioPayload(projects: Project[], costs: Cost[]) {
  return projects.map(p => {
    const now = new Date();
    const start = parseISO(p.startDate);
    const end = parseISO(p.deadline);
    const totalDays = Math.max(1, differenceInCalendarDays(end, start));
    const elapsedDays = Math.max(0, differenceInCalendarDays(now, start));

    const temporalProgress = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
    const physicalProgress = getProjectProgressWithChecklist(p.id);
    const projectCosts = costs.filter(c => c.projectId === p.id);
    const totalSpent = projectCosts.reduce((s, c) => s + c.amount, 0);
    const budgetUsed = p.budget > 0 ? Math.round((totalSpent / p.budget) * 100) : 0;

    const idp = temporalProgress > 0 ? +(physicalProgress / temporalProgress).toFixed(2) : 1;
    const idc = budgetUsed > 0 ? +(physicalProgress / budgetUsed).toFixed(2) : 1;

    return {
      nome: p.name,
      status: p.status,
      orcamento: formatCurrency(p.budget),
      gasto: formatCurrency(totalSpent),
      saldo: formatCurrency(p.budget - totalSpent),
      prazo: p.deadline,
      inicio: p.startDate,
      diasRestantes: Math.max(0, differenceInCalendarDays(end, now)),
      progressoFisico: `${physicalProgress}%`,
      progressoTemporal: `${temporalProgress}%`,
      orcamentoConsumido: `${budgetUsed}%`,
      idp,
      idc,
      custosPendentes: projectCosts.filter(c => c.status === 'pending').length,
      custosPagos: projectCosts.filter(c => c.status === 'paid').length,
      totalCustos: projectCosts.length,
    };
  });
}

/* ─── Helpers ─── */
const riskConfig = {
  baixo: { label: 'Baixo', color: 'text-[hsl(var(--status-success))]', bg: 'bg-[hsl(var(--status-success))]/10', border: 'border-[hsl(var(--status-success))]/20' },
  medio: { label: 'Médio', color: 'text-[hsl(var(--status-warning))]', bg: 'bg-[hsl(var(--status-warning))]/10', border: 'border-[hsl(var(--status-warning))]/20' },
  alto: { label: 'Alto', color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/20' },
};

const prioConfig = {
  alta: { label: 'Alta', color: 'text-destructive', bg: 'bg-destructive/10' },
  media: { label: 'Média', color: 'text-[hsl(var(--status-warning))]', bg: 'bg-[hsl(var(--status-warning))]/10' },
  baixa: { label: 'Baixa', color: 'text-[hsl(var(--status-success))]', bg: 'bg-[hsl(var(--status-success))]/10' },
};

function idpColor(v: number) {
  if (v >= 1) return 'text-[hsl(var(--status-success))]';
  if (v >= 0.85) return 'text-[hsl(var(--status-warning))]';
  return 'text-destructive';
}

function idpIcon(status: string) {
  if (status === 'adiantado') return <ArrowUpRight className="h-3.5 w-3.5 text-[hsl(var(--status-success))]" />;
  if (status === 'no_prazo') return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
  return <ArrowDownRight className="h-3.5 w-3.5 text-destructive" />;
}

function parsePercent(s: string) {
  return parseInt(s.replace('%', ''), 10) || 0;
}

/* ─── Main component ─── */
export function AIAnalyticsTab({ projects, costs, selectedProjectId }: Props) {
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeProjects = useMemo(() => {
    return selectedProjectId === 'all'
      ? projects
      : projects.filter(p => p.id === selectedProjectId);
  }, [projects, selectedProjectId]);

  const portfolio = useMemo(() => buildPortfolioPayload(activeProjects, costs), [activeProjects, costs]);

  const generate = async () => {
    setLoading(true);
    setError(null);
    setDiagnostico(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('ai-analytics', {
        body: { portfolio },
      });

      if (fnError) throw new Error(fnError.message || 'Erro ao chamar a função');
      if (data?.error) throw new Error(data.error);
      if (!data?.diagnostico) throw new Error('Resposta inválida da IA');

      setDiagnostico(data.diagnostico);
    } catch (e: any) {
      const msg = e?.message || 'Erro ao gerar diagnóstico';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* CTA Panel */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel p-5 space-y-4"
      >
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-semibold text-foreground">Diagnóstico com Inteligência Artificial</h3>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              Analisa {activeProjects.length} projeto{activeProjects.length !== 1 ? 's' : ''} com
              {' '}{costs.length} registro{costs.length !== 1 ? 's' : ''} de custo — IDP, IDC, alertas de risco e recomendações priorizadas.
            </p>
          </div>
        </div>

        <Button
          onClick={generate}
          disabled={loading || activeProjects.length === 0}
          className="gap-2"
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {loading ? 'Analisando…' : diagnostico ? 'Regenerar Diagnóstico' : 'Gerar Diagnóstico com IA'}
        </Button>
      </motion.div>

      {/* Loading */}
      <AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            <div className="panel p-5 space-y-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="panel p-5 space-y-3">
                  <Skeleton className="h-5 w-32" />
                  <div className="flex gap-4">
                    <Skeleton className="h-10 w-16" />
                    <Skeleton className="h-10 w-16" />
                  </div>
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
            <div className="panel p-5 space-y-3">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel p-5 border border-destructive/30 bg-destructive/5 flex items-start gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-medium text-destructive">{error}</p>
            <p className="text-[12px] text-muted-foreground mt-1">Verifique sua conexão e tente novamente.</p>
          </div>
        </motion.div>
      )}

      {/* ─── RESULTADO ─── */}
      <AnimatePresence>
        {diagnostico && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* Resumo Executivo */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="panel p-5 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-primary" />
              <div className="flex items-center gap-2.5 mb-3">
                <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center">
                  <Brain className="h-3.5 w-3.5 text-primary" />
                </div>
                <h3 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Resumo Executivo</h3>
                <span className="ml-auto text-[9px] font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  Gerado por IA
                </span>
              </div>
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                {diagnostico.resumoExecutivo}
              </p>
            </motion.div>

            {/* Diagnóstico por Projeto */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-2 mb-3 px-1">
                <BarChart3 className="h-4 w-4 text-foreground/40" />
                <h3 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Diagnóstico por Projeto</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {diagnostico.projetos.map((proj, i) => {
                  const risk = riskConfig[proj.risco];
                  const progFisico = parsePercent(proj.progressoFisico);
                  const progOrc = parsePercent(proj.orcamentoConsumido);

                  return (
                    <motion.div
                      key={proj.nome}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.06 }}
                      className="panel p-5 hover:-translate-y-[1px] transition-all duration-200 space-y-4"
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-[13px] font-semibold text-foreground leading-tight">{proj.nome}</h4>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${risk.bg} ${risk.color}`}>
                          {risk.label}
                        </span>
                      </div>

                      {/* IDP & IDC */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/55">IDP</span>
                          <div className="flex items-end gap-1.5">
                            <span className={`text-[22px] font-bold font-mono-data leading-none tracking-tight ${idpColor(proj.idp)}`}>
                              {proj.idp.toFixed(2)}
                            </span>
                            {idpIcon(proj.idpStatus)}
                          </div>
                          <span className="text-[10px] text-muted-foreground/50">
                            {proj.idpStatus === 'adiantado' ? 'Adiantado' : proj.idpStatus === 'no_prazo' ? 'No prazo' : 'Atrasado'}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/55">IDC</span>
                          <div className="flex items-end gap-1.5">
                            <span className={`text-[22px] font-bold font-mono-data leading-none tracking-tight ${idpColor(proj.idc)}`}>
                              {proj.idc.toFixed(2)}
                            </span>
                            {idpIcon(proj.idcStatus === 'eficiente' ? 'adiantado' : proj.idcStatus === 'no_limite' ? 'no_prazo' : 'atrasado')}
                          </div>
                          <span className="text-[10px] text-muted-foreground/50">
                            {proj.idcStatus === 'eficiente' ? 'Eficiente' : proj.idcStatus === 'no_limite' ? 'No limite' : 'Ineficiente'}
                          </span>
                        </div>
                      </div>

                      {/* Progress bars */}
                      <div className="space-y-2.5">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-[10px] text-muted-foreground">Progresso Físico</span>
                            <span className="text-[10px] font-mono-data font-semibold text-foreground">{proj.progressoFisico}</span>
                          </div>
                          <Progress value={progFisico} className="h-1.5" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-[10px] text-muted-foreground">Orçamento Consumido</span>
                            <span className="text-[10px] font-mono-data font-semibold text-foreground">{proj.orcamentoConsumido}</span>
                          </div>
                          <Progress value={progOrc} className="h-1.5" />
                        </div>
                      </div>

                      {/* Analysis */}
                      <p className="text-[11px] text-muted-foreground leading-relaxed border-t border-border pt-3">
                        {proj.analise}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Alertas Críticos */}
            {diagnostico.alertasCriticos.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <div className="flex items-center gap-2 mb-3 px-1">
                  <ShieldAlert className="h-4 w-4 text-destructive/60" />
                  <h3 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Alertas Críticos</h3>
                  <span className="text-[10px] font-mono-data font-semibold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                    {diagnostico.alertasCriticos.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {diagnostico.alertasCriticos.map((alerta, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.05 }}
                      className="panel p-4 border-l-[3px] border-l-destructive bg-destructive/[0.03]"
                    >
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[12px] font-semibold text-foreground">{alerta.titulo}</span>
                            <span className="text-[10px] text-muted-foreground">· {alerta.projeto}</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">{alerta.descricao}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recomendações */}
            {diagnostico.recomendacoes.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <div className="flex items-center gap-2 mb-3 px-1">
                  <Lightbulb className="h-4 w-4 text-[hsl(var(--status-warning))]/60" />
                  <h3 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Recomendações Prioritárias</h3>
                </div>
                <div className="panel overflow-hidden">
                  <div className="divide-y divide-border/50">
                    {diagnostico.recomendacoes.map((rec, i) => {
                      const prio = prioConfig[rec.prioridade];
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 + i * 0.04 }}
                          className="px-5 py-3.5 flex items-start gap-4 hover:bg-muted/30 transition-colors"
                        >
                          <span className="text-[14px] font-bold font-mono-data text-muted-foreground/30 mt-0.5 w-5 shrink-0 text-right">
                            {i + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-medium text-foreground leading-relaxed">{rec.acao}</p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${prio.bg} ${prio.color}`}>
                                {prio.label}
                              </span>
                              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {rec.prazo}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Tendências */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="panel p-5"
            >
              <div className="flex items-center gap-2.5 mb-3">
                <div className="h-5 w-5 rounded bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-3 w-3 text-primary" />
                </div>
                <h3 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Tendências do Portfólio</h3>
              </div>
              <p className="text-[12px] text-muted-foreground leading-relaxed">
                {diagnostico.tendencias}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
