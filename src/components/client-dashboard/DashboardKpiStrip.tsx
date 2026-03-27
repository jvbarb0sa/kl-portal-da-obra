import { cn } from '@/lib/utils';

interface DashboardKpiStripProps {
  activeCount: number;
  avgProgress: number;
  nearestDeadline?: { name: string; daysLeft: number };
  pendingApprovals: number;
}

function accentColor(type: 'active' | 'progress' | 'deadline' | 'approvals', props: DashboardKpiStripProps) {
  switch (type) {
    case 'active': return '#0f1f3d';
    case 'progress': return props.avgProgress >= 50 ? '#10b981' : '#f59e0b';
    case 'deadline': {
      if (!props.nearestDeadline) return '#0f1f3d';
      return props.nearestDeadline.daysLeft < 0 ? '#ef4444'
        : props.nearestDeadline.daysLeft < 7 ? '#ef4444'
        : props.nearestDeadline.daysLeft < 30 ? '#f59e0b'
        : '#0f1f3d';
    }
    case 'approvals': return props.pendingApprovals > 0 ? '#f59e0b' : '#10b981';
  }
}

function KpiCard({ accent, label, value, valueColor, detail, progress }: {
  accent: string;
  label: string;
  value: string;
  valueColor?: string;
  detail: string;
  progress?: { pct: number; color: string };
}) {
  return (
    <div
      className="relative overflow-hidden bg-white transition-all duration-[180ms] w-full max-w-full"
      style={{
        border: '1px solid #e2e8f0',
        borderRadius: 14,
        padding: '18px 20px',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.07)';
        (e.currentTarget as HTMLDivElement).style.borderColor = '#cbd5e1';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
        (e.currentTarget as HTMLDivElement).style.borderColor = '#e2e8f0';
      }}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-0 right-0"
        style={{ height: 3, background: accent, borderRadius: '14px 14px 0 0' }}
      />

      <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#a0aec0', letterSpacing: '0.07em', marginBottom: 8 }}>
        {label}
      </p>
      <p style={{
        fontSize: 28, fontWeight: 700, color: valueColor || '#0d1829',
        letterSpacing: '-0.4px', fontVariantNumeric: 'tabular-nums', lineHeight: 1, marginBottom: 6,
      }}>
        {value}
      </p>

      {progress && (
        <div style={{ height: 4, borderRadius: 2, background: '#f1f5f9', marginTop: 8, marginBottom: 4, overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 2, width: `${Math.min(progress.pct, 100)}%`, background: progress.color, transition: 'width 600ms ease-out' }} />
        </div>
      )}

      <p style={{ fontSize: 12, color: '#718096' }}>{detail}</p>
    </div>
  );
}

export function DashboardKpiStrip({ activeCount, avgProgress, nearestDeadline, pendingApprovals }: DashboardKpiStripProps) {
  const props = { activeCount, avgProgress, nearestDeadline, pendingApprovals };

  const deadlineValue = nearestDeadline
    ? nearestDeadline.daysLeft < 0
      ? `${Math.abs(nearestDeadline.daysLeft)}d`
      : `${nearestDeadline.daysLeft}d`
    : '—';

  const deadlineColor = nearestDeadline
    ? nearestDeadline.daysLeft < 0 ? '#ef4444'
      : nearestDeadline.daysLeft < 30 ? '#f59e0b'
      : '#0d1829'
    : '#0d1829';

  const progressColor = avgProgress >= 50 ? '#10b981' : '#f59e0b';

  return (
    <div className="grid gap-3 w-full max-w-full" style={{ width: '100%', maxWidth: '100%', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
      <KpiCard
        accent={accentColor('active', props)}
        label="Obras ativas"
        value={String(activeCount)}
        detail="em andamento"
      />
      <KpiCard
        accent={accentColor('progress', props)}
        label="Progresso médio"
        value={`${avgProgress}%`}
        valueColor={progressColor}
        detail="média geral"
        progress={{ pct: avgProgress, color: progressColor }}
      />
      <KpiCard
        accent={accentColor('deadline', props)}
        label="Próximo prazo"
        value={deadlineValue}
        valueColor={deadlineColor}
        detail={nearestDeadline?.name || '—'}
      />
      <KpiCard
        accent={accentColor('approvals', props)}
        label="Aprovações"
        value={String(pendingApprovals)}
        valueColor={pendingApprovals > 0 ? '#f59e0b' : '#10b981'}
        detail={pendingApprovals > 0 ? 'aguardando' : 'em dia'}
      />
    </div>
  );
}
