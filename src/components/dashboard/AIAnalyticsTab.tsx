import { useState, useMemo } from 'react';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RefreshCw, Brain, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { formatCurrency } from '@/lib/utils';
import type { Project, Cost } from '@/types';
import { toast } from 'sonner';

interface Props {
  projects: Project[];
  costs: Cost[];
  selectedProjectId: string;
}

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

    const pendingCosts = projectCosts.filter(c => c.status === 'pending').length;
    const paidCosts = projectCosts.filter(c => c.status === 'paid').length;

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
      custosPendentes: pendingCosts,
      custosPagos: paidCosts,
      totalCustos: projectCosts.length,
    };
  });
}

export function AIAnalyticsTab({ projects, costs, selectedProjectId }: Props) {
  const [report, setReport] = useState<string | null>(null);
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
    setReport(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('ai-analytics', {
        body: { portfolio },
      });

      if (fnError) {
        throw new Error(fnError.message || 'Erro ao chamar a função');
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      setReport(data.report);
    } catch (e: any) {
      const msg = e?.message || 'Erro ao gerar diagnóstico';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary + CTA */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel p-6 border border-border rounded-xl space-y-4"
      >
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-semibold text-foreground">Diagnóstico com Inteligência Artificial</h3>
            <p className="text-[13px] text-muted-foreground mt-0.5">
              A IA analisará {activeProjects.length} projeto{activeProjects.length !== 1 ? 's' : ''} com
              {' '}{costs.length} registro{costs.length !== 1 ? 's' : ''} de custo e gerará um relatório completo
              com indicadores IDP/IDC, alertas de risco e recomendações prioritárias.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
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
            {loading ? 'Analisando…' : report ? 'Regenerar Diagnóstico' : 'Gerar Diagnóstico com IA'}
          </Button>
        </div>
      </motion.div>

      {/* Loading skeleton */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="panel p-6 border border-border rounded-xl space-y-4"
          >
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
            <div className="pt-2 space-y-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="pt-2 space-y-3">
              <Skeleton className="h-5 w-52" />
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
          className="panel p-5 border border-destructive/30 rounded-xl bg-destructive/5 flex items-start gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-medium text-destructive">{error}</p>
            <p className="text-[12px] text-muted-foreground mt-1">Verifique sua conexão e tente novamente.</p>
          </div>
        </motion.div>
      )}

      {/* Report */}
      <AnimatePresence>
        {report && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="panel p-6 md:p-8 border border-border rounded-xl"
          >
            <div className="prose prose-sm dark:prose-invert max-w-none
              prose-headings:text-foreground prose-headings:font-semibold
              prose-h2:text-[16px] prose-h2:mt-6 prose-h2:mb-3
              prose-h3:text-[14px] prose-h3:mt-4 prose-h3:mb-2
              prose-p:text-[13px] prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-li:text-[13px] prose-li:text-muted-foreground
              prose-strong:text-foreground prose-strong:font-semibold
              prose-code:text-[12px] prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
            ">
              <ReactMarkdown>{report}</ReactMarkdown>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
