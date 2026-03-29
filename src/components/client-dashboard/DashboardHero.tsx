import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { addDays } from 'date-fns';
import { getProjectStages } from '@/stores/projectStore';
import type { Stage } from '@/types';
import { ArrowRight } from 'lucide-react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect, useRef } from 'react';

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

const springTransition = { type: 'spring' as const, stiffness: 260, damping: 24, mass: 0.8 };
const childVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { ...springTransition, delay: 0.1 + i * 0.07 },
  }),
};

/** Animated counter — counts from 0 to target, 750ms easeOutExpo, 250ms delay */
function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionVal = useMotionValue(0);
  const rounded = useTransform(motionVal, v => Math.round(v));

  useEffect(() => {
    const controls = animate(motionVal, value, {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1], // easeOutExpo
      delay: 0.25,
    });
    const unsub = rounded.on('change', v => {
      if (ref.current) ref.current.textContent = `${v}${suffix}`;
    });
    return () => { controls.stop(); unsub(); };
  }, [value, suffix, motionVal, rounded]);

  return <span ref={ref}>{`0${suffix}`}</span>;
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
    <motion.div
      className="relative overflow-hidden group cursor-default"
      style={{
        width: '100%',
        background: 'linear-gradient(135deg, #e8472a 0%, #c73a22 100%)',
        borderRadius: 16,
        padding: '34px 38px',
      }}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springTransition}
      whileHover={{
        y: -2,
        boxShadow: '0 20px 50px -12px rgba(200, 58, 34, 0.35)',
        transition: { duration: 0.25, ease: 'easeOut' },
      }}
    >
      {/* Geometric pattern overlay — opacity 0.06 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.04) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.06) 0%, transparent 50%),
            linear-gradient(135deg, transparent 25%, rgba(255,255,255,0.015) 25%, rgba(255,255,255,0.015) 50%, transparent 50%, transparent 75%, rgba(255,255,255,0.015) 75%)
          `,
          backgroundSize: '100% 100%, 100% 100%, 40px 40px',
        }}
      />

      {/* Depth gradient overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(135deg, transparent 60%, rgba(0,0,0,0.12) 100%)' }}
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
          <motion.div
            className="flex items-center gap-3"
            style={{ marginBottom: 14 }}
            custom={0}
            initial="hidden"
            animate="visible"
            variants={childVariants}
          >
            <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.70)' }}>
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
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.70)' }}>
                    {onlineCount} {onlineCount === 1 ? 'profissional online' : 'profissionais online'}
                  </span>
                </div>
              </>
            )}
          </motion.div>

          {/* Greeting — 36px, weight 800 */}
          <motion.h1
            style={{ fontSize: 36, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.6px', marginBottom: 8, lineHeight: 1.1 }}
            custom={1}
            initial="hidden"
            animate="visible"
            variants={childVariants}
          >
            {getGreeting()}, {firstName}
          </motion.h1>

          {/* Subtitle with pulsing dot */}
          <motion.p
            className="flex items-center gap-2"
            style={{ fontSize: 14, color: 'rgba(255,255,255,0.90)', lineHeight: 1.6, maxWidth: 500 }}
            custom={2}
            initial="hidden"
            animate="visible"
            variants={childVariants}
          >
            <span
              className="shrink-0 rounded-full"
              style={{
                width: 6,
                height: 6,
                background: '#ffffff',
                animation: 'heroSubtitlePulse 2s ease-in-out infinite',
              }}
            />
            {subtitle}
          </motion.p>

          {/* CTA */}
          {totalPendingApprovals > 0 && (
            <motion.div custom={3} initial="hidden" animate="visible" variants={childVariants}>
              <Link
                to={approvalsHref}
                className="inline-flex items-center gap-2 transition-all duration-150 hover:-translate-y-px active:scale-[0.985]"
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
            </motion.div>
          )}
        </div>

        {/* Right — KPI widget */}
        <motion.div
          className="hidden md:flex items-center shrink-0"
          style={{
            background: 'rgba(0,0,0,0.18)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 14,
            padding: '22px 28px',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            alignSelf: 'center',
          }}
          custom={2}
          initial="hidden"
          animate="visible"
          variants={childVariants}
        >
          {/* Obras */}
          <div className="text-center relative" style={{ padding: '0 28px' }}>
            <p style={{ fontSize: 32, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.5px', fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace', fontVariantNumeric: 'tabular-nums', lineHeight: 1, marginBottom: 7 }}>
              <AnimatedNumber value={activeProjectsCount} />
            </p>
            <p style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.55)' }}>
              Obras
            </p>
            <div className="absolute" style={{ right: 0, top: '10%', bottom: '10%', width: 1, background: 'rgba(255,255,255,0.15)' }} />
          </div>

          {/* Progresso */}
          <div className="text-center relative" style={{ padding: '0 28px' }}>
            <p style={{ fontSize: 32, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.5px', fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace', fontVariantNumeric: 'tabular-nums', lineHeight: 1, marginBottom: 7 }}>
              <AnimatedNumber value={avgProgress} suffix="%" />
            </p>
            <p style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.55)' }}>
              Progresso
            </p>
            {nearestDeadlineDays !== undefined && (
              <div className="absolute" style={{ right: 0, top: '10%', bottom: '10%', width: 1, background: 'rgba(255,255,255,0.15)' }} />
            )}
          </div>

          {/* Prazo */}
          {nearestDeadlineDays !== undefined && (
            <div className="text-center" style={{ padding: '0 28px' }}>
              <p style={{
                fontSize: 32, fontWeight: 800, fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace', fontVariantNumeric: 'tabular-nums', lineHeight: 1, marginBottom: 7,
                letterSpacing: '-0.5px',
                color: nearestDeadlineDays < 0 ? '#fecaca' : nearestDeadlineDays < 30 ? '#fef08a' : '#ffffff',
              }}>
                <AnimatedNumber value={Math.abs(nearestDeadlineDays)} suffix="d" />
              </p>
              <p style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.55)' }}>
                {nearestDeadlineDays < 0 ? 'Atraso' : 'Restantes'}
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Pulsing dot keyframe */}
      <style>{`
        @keyframes heroSubtitlePulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.4); opacity: 0.4; }
        }
      `}</style>
    </motion.div>
  );
}
