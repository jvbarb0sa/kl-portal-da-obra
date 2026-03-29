import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { addDays } from 'date-fns';
import { getProjectStages } from '@/stores/projectStore';
import type { Stage } from '@/types';
import { ArrowRight } from 'lucide-react';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getContextualSubtitle(
  activeProjects: { name: string; id: string }[],
  allStages: Stage[],
  recentUpdatesCount: number,
  totalPendingApprovals: number,
): string {
  const now = new Date();
  const oneWeekAgo = addDays(now, -7);

  const recentCompletions = allStages.filter(
    s => s.status === 'completed' && s.endDate && new Date(s.endDate) >= oneWeekAgo
  );

  if (totalPendingApprovals > 0) {
    return `Você tem ${totalPendingApprovals} ${totalPendingApprovals === 1 ? 'aprovação pendente' : 'aprovações pendentes'} para revisar.`;
  }

  if (recentCompletions.length > 0) {
    const latest = recentCompletions[0];
    const project = activeProjects.find(p => {
      const stages = getProjectStages(p.id);
      return stages.some(s => s.id === latest.id);
    });
    if (project) {
      return `A etapa "${latest.name}" de ${project.name} foi concluída recentemente.`;
    }
  }

  if (recentUpdatesCount > 0) {
    return `${recentUpdatesCount} ${recentUpdatesCount === 1 ? 'atualização recente' : 'atualizações recentes'} nas suas obras.`;
  }

  if (activeProjects.length === 0) return 'Nenhuma obra ativa no momento.';
  return `Você tem ${activeProjects.length} ${activeProjects.length === 1 ? 'obra ativa' : 'obras ativas'}.`;
}

interface DashboardHeroProps {
  firstName: string;
  activeProjectsCount: number;
  totalPendingApprovals: number;
  recentUpdatesCount: number;
  allStages: Stage[];
  activeProjects: { name: string; id: string }[];
  onlineCount: number;
  avgProgress?: number;
  nearestDeadlineDays?: number;
  approvalsHref?: string;
}

export function DashboardHero({
  firstName,
  activeProjectsCount,
  totalPendingApprovals,
  recentUpdatesCount,
  allStages,
  activeProjects,
  onlineCount,
  avgProgress = 0,
  nearestDeadlineDays,
  approvalsHref = '/client/projects',
}: DashboardHeroProps) {
  const subtitle = getContextualSubtitle(activeProjects, allStages, recentUpdatesCount, totalPendingApprovals);
  const today = format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR });

  return (
    <div
      className="relative overflow-hidden"
      style={{
        width: '100%',
        background: 'linear-gradient(135deg, #e8472a 0%, #c73a22 100%)',
        borderRadius: 16,
        padding: '34px 38px',
      }}
    >
      {/* Geometric pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.06) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.08) 0%, transparent 50%),
            linear-gradient(135deg, transparent 25%, rgba(255,255,255,0.02) 25%, rgba(255,255,255,0.02) 50%, transparent 50%, transparent 75%, rgba(255,255,255,0.02) 75%)
          `,
          backgroundSize: '100% 100%, 100% 100%, 40px 40px',
        }}
      />

      {/* Bottom edge highlight */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0"
        style={{ height: 1, background: 'rgba(255,255,255,0.10)' }}
      />

      <div className="relative flex items-center justify-between gap-8 w-full">
        {/* Left — text */}
        <div className="min-w-0 flex-1">
          {/* Date + online */}
          <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.55)' }}>
              {today}
            </span>
            {onlineCount > 0 && (
              <>
                <div style={{ width: 1, height: 12, background: 'rgba(255,255,255,0.25)' }} />
                <div className="flex items-center gap-1.5">
                  <div
                    className="animate-pulse rounded-full"
                    style={{ width: 6, height: 6, background: '#a7f3d0' }}
                  />
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>
                    {onlineCount} {onlineCount === 1 ? 'profissional online' : 'profissionais online'}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Greeting */}
          <h1 style={{ fontSize: 30, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.5px', marginBottom: 8 }}>
            {getGreeting()}, {firstName}
          </h1>

          {/* Subtitle */}
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.78)', lineHeight: 1.6, maxWidth: 500 }}>
            {subtitle}
          </p>

          {/* CTA */}
          {totalPendingApprovals > 0 && (
            <Link
              to={approvalsHref}
              className="inline-flex items-center gap-2 transition-all duration-150 hover:-translate-y-px"
              style={{
                marginTop: 20,
                background: '#ffffff',
                borderRadius: 8,
                padding: '9px 18px',
                fontSize: 13,
                fontWeight: 600,
                color: '#c73a22',
                boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
              }}
            >
              <ArrowRight className="h-3.5 w-3.5" />
              Ver {totalPendingApprovals} {totalPendingApprovals === 1 ? 'aprovação' : 'aprovações'}
            </Link>
          )}
        </div>

        {/* Right — KPI widget */}
        <div
          className="hidden md:flex items-center shrink-0"
          style={{
            background: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: 14,
            padding: '22px 28px',
            backdropFilter: 'blur(12px)',
            alignSelf: 'center',
          }}
        >
          {/* Obras */}
          <div className="text-center relative" style={{ padding: '0 28px' }}>
            <p style={{ fontSize: 28, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.5px', fontVariantNumeric: 'tabular-nums', lineHeight: 1, marginBottom: 7 }}>
              {activeProjectsCount}
            </p>
            <p style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.55)' }}>
              Obras
            </p>
            <div className="absolute" style={{ right: 0, top: '10%', bottom: '10%', width: 1, background: 'rgba(255,255,255,0.18)' }} />
          </div>

          {/* Progresso */}
          <div className="text-center relative" style={{ padding: '0 28px' }}>
            <p style={{ fontSize: 28, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.5px', fontVariantNumeric: 'tabular-nums', lineHeight: 1, marginBottom: 7 }}>
              {avgProgress}%
            </p>
            <p style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.55)' }}>
              Progresso
            </p>
            {nearestDeadlineDays !== undefined && (
              <div className="absolute" style={{ right: 0, top: '10%', bottom: '10%', width: 1, background: 'rgba(255,255,255,0.18)' }} />
            )}
          </div>

          {/* Prazo */}
          {nearestDeadlineDays !== undefined && (
            <div className="text-center" style={{ padding: '0 28px' }}>
              <p style={{
                fontSize: 28, fontWeight: 700, fontVariantNumeric: 'tabular-nums', lineHeight: 1, marginBottom: 7,
                letterSpacing: '-0.5px',
                color: nearestDeadlineDays < 0 ? '#fecaca' : nearestDeadlineDays < 30 ? '#fef08a' : '#ffffff',
              }}>
                {nearestDeadlineDays < 0 ? `${Math.abs(nearestDeadlineDays)}d` : `${nearestDeadlineDays}d`}
              </p>
              <p style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.55)' }}>
                {nearestDeadlineDays < 0 ? 'Atraso' : 'Restantes'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
