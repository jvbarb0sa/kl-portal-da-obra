import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { addDays } from 'date-fns';
import { ArrowRight } from 'lucide-react';
import { getProjectStages } from '@/stores/projectStore';
import type { Stage } from '@/types';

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
        maxWidth: '100%',
        background: '#0f1f3d',
        borderRadius: 18,
        padding: '28px 32px',
      }}
    >
      {/* Decorative circles */}
      <div
        className="pointer-events-none absolute"
        style={{
          top: -60, right: -40,
          width: 280, height: 280,
          background: 'radial-gradient(circle, rgba(232,71,42,0.12) 0%, transparent 65%)',
        }}
      />
      <div
        className="pointer-events-none absolute"
        style={{
          bottom: -80, left: 120,
          width: 320, height: 320,
          background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 60%)',
        }}
      />

      <div className="relative flex items-center justify-between gap-6 w-full max-w-full">
        {/* Left side */}
        <div className="min-w-0 w-full max-w-full">
          <div className="flex items-center gap-2 mb-2">
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)' }}>
              {today}
            </p>
            {onlineCount > 0 && (
              <>
                <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: 11 }}>·</span>
                <div className="flex items-center gap-1.5">
                  <div
                    className="animate-pulse rounded-full"
                    style={{ width: 7, height: 7, background: '#10b981', boxShadow: '0 0 0 2px rgba(16,185,129,0.25)' }}
                  />
                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                    <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>{onlineCount}</span>{' '}
                    {onlineCount === 1 ? 'profissional online' : 'profissionais online'}
                  </p>
                </div>
              </>
            )}
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.4px', marginBottom: 6 }}>
            {getGreeting()}, {firstName}
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>
            {subtitle}
          </p>

          {totalPendingApprovals > 0 && (
            <Link
              to={approvalsHref}
              className="inline-flex items-center gap-1.5 mt-4 transition-all duration-150 hover:-translate-y-px"
              style={{
                background: 'rgba(232,71,42,0.85)',
                borderRadius: 8,
                padding: '8px 16px',
                fontSize: 13,
                fontWeight: 600,
                color: '#ffffff',
              }}
            >
              <ArrowRight className="h-3.5 w-3.5" />
              Ver {totalPendingApprovals} {totalPendingApprovals === 1 ? 'aprovação' : 'aprovações'}
            </Link>
          )}
        </div>

        {/* Right side — mini stats (desktop only) */}
        <div
          className="hidden md:flex items-center gap-6 shrink-0"
          style={{
            padding: '16px 20px',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 14,
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="text-center">
            <p style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', fontVariantNumeric: 'tabular-nums' }}>
              {activeProjectsCount}
            </p>
            <p style={{ fontSize: 10, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Obras
            </p>
          </div>
          <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.1)' }} />
          <div className="text-center">
            <p style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', fontVariantNumeric: 'tabular-nums' }}>
              {avgProgress}%
            </p>
            <p style={{ fontSize: 10, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Progresso
            </p>
          </div>
          {nearestDeadlineDays !== undefined && (
            <>
              <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.1)' }} />
              <div className="text-center">
                <p style={{
                  fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums',
                  color: nearestDeadlineDays < 0 ? '#ef4444' : nearestDeadlineDays < 30 ? '#f59e0b' : '#ffffff',
                }}>
                  {nearestDeadlineDays < 0 ? `${Math.abs(nearestDeadlineDays)}d` : `${nearestDeadlineDays}d`}
                </p>
                <p style={{ fontSize: 10, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {nearestDeadlineDays < 0 ? 'Atraso' : 'Restantes'}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
