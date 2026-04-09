import { useMemo } from 'react';
import { Brain, TrendingDown, TrendingUp, AlertTriangle, Clock, DollarSign, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { differenceInDays } from 'date-fns';
import type { Project, Stage } from '@/types';

interface DiagnosticInsight {
  icon: React.ElementType;
  text: string;
  tone: 'positive' | 'warning' | 'risk' | 'neutral';
  priority: number;
}

interface DiagnosticProps {
  projects: Project[];
  stages: Stage[];
  avgProgress: number;
  totalBudget: number;
  totalSpent: number;
}

const toneStyles = {
  positive: 'text-status-success',
  warning: 'text-status-warning',
  risk: 'text-destructive',
  neutral: 'text-muted-foreground',
};

const toneBadge = {
  positive: 'bg-status-success/10 text-status-success border-status-success/20',
  warning: 'bg-status-warning/10 text-status-warning border-status-warning/20',
  risk: 'bg-destructive/10 text-destructive border-destructive/20',
  neutral: 'bg-secondary text-muted-foreground border-border',
};

export function AIDiagnosticBlock({ projects, stages, avgProgress, totalBudget, totalSpent }: DiagnosticProps) {
  const insights = useMemo(() => {
    const result: DiagnosticInsight[] = [];
    const today = new Date();

    const budgetPct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    if (budgetPct > 90) {
      result.push({ icon: DollarSign, text: `Orçamento global em ${Math.round(budgetPct)}% - limite crítico atingido`, tone: 'risk', priority: 1 });
    } else if (budgetPct > 70) {
      result.push({ icon: DollarSign, text: `${Math.round(budgetPct)}% do orçamento consumido - monitorar de perto`, tone: 'warning', priority: 3 });
    }

    const overdue = projects.filter(p => differenceInDays(new Date(p.deadline), today) < 0 && (p.status === 'active' || p.status === 'risk'));
    if (overdue.length > 0) {
      result.push({ icon: Clock, text: `${overdue.length} obra${overdue.length > 1 ? 's' : ''} com prazo ultrapassado`, tone: 'risk', priority: 0 });
    }

    const critical = projects.filter(p => {
      const d = differenceInDays(new Date(p.deadline), today);
      return d >= 0 && d <= 7 && (p.status === 'active' || p.status === 'risk');
    });
    if (critical.length > 0) {
      result.push({ icon: AlertTriangle, text: `${critical.length} obra${critical.length > 1 ? 's vencem' : ' vence'} nos próximos 7 dias`, tone: 'warning', priority: 2 });
    }

    const blocked = stages.filter(s => s.status === 'blocked');
    if (blocked.length > 0) {
      result.push({ icon: AlertTriangle, text: `${blocked.length} etapa${blocked.length > 1 ? 's bloqueadas' : ' bloqueada'} - investigar impedimentos`, tone: 'warning', priority: 2 });
    }

    if (avgProgress >= 70) {
      result.push({ icon: TrendingUp, text: `Progresso médio saudável em ${Math.round(avgProgress)}%`, tone: 'positive', priority: 5 });
    } else if (avgProgress < 30 && projects.length > 0) {
      result.push({ icon: TrendingDown, text: `Progresso médio baixo (${Math.round(avgProgress)}%) - verificar cronograma`, tone: 'warning', priority: 3 });
    }

    if (result.length === 0) {
      result.push({ icon: CheckCircle2, text: 'Todas as métricas dentro do esperado', tone: 'positive', priority: 10 });
    }

    return result.sort((a, b) => a.priority - b.priority).slice(0, 4);
  }, [projects, stages, avgProgress, totalBudget, totalSpent]);

  return (
    <div className="space-y-2">
      {insights.map((insight, i) => {
        const Icon = insight.icon;
        return (
          <div key={i} className="flex items-start gap-2.5 py-1.5">
            <div className={cn('mt-0.5 shrink-0', toneStyles[insight.tone])}>
              <Icon className="h-3.5 w-3.5" />
            </div>
            <p className="text-[12px] text-foreground leading-relaxed flex-1">{insight.text}</p>
            <Badge className={cn('text-[9px] font-bold px-1.5 py-0 shrink-0', toneBadge[insight.tone])}>
              {insight.tone === 'risk' ? 'Crítico' : insight.tone === 'warning' ? 'Atenção' : insight.tone === 'positive' ? 'OK' : '-'}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}
