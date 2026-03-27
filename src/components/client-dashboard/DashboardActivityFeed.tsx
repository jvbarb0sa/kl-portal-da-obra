import { CheckCircle2, Layers, Phone, AlertTriangle, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { relativeTime } from '@/lib/relativeTime';

interface ActivityItem {
  id: string;
  type: 'update' | 'stage' | 'call';
  title: string;
  subtitle: string;
  date: string;
  tone: 'neutral' | 'positive' | 'info';
}

interface DashboardActivityFeedProps {
  items: ActivityItem[];
}

const iconConfig: Record<string, { bg: string; Icon: typeof Layers; color: string }> = {
  update:  { bg: '#f0fdf4', Icon: Layers,        color: '#10b981' },
  stage:   { bg: '#f0fdf4', Icon: CheckCircle2,   color: '#10b981' },
  call:    { bg: '#eff6ff', Icon: Phone,           color: '#3b82f6' },
};

export function DashboardActivityFeed({ items }: DashboardActivityFeedProps) {
  return (
    <div className="bg-white overflow-hidden w-full max-w-full" style={{ width: '100%', maxWidth: '100%', border: '1px solid #e2e8f0', borderRadius: 14 }}>
      {/* Header */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '16px 20px 14px', borderBottom: '1px solid #f1f5f9' }}
      >
        <p style={{ fontSize: 14, fontWeight: 600, color: '#0d1829' }}>Atividade recente</p>
        <Link
          to="/client/timeline"
          className="group flex items-center gap-1 transition-colors duration-150"
          style={{ fontSize: 13, fontWeight: 600, color: '#e8472a' }}
        >
          Ver tudo <span className="transition-transform duration-150 group-hover:translate-x-0.5 inline-block">→</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div style={{ padding: '32px 20px', textAlign: 'center' }}>
          <CheckCircle2 style={{ width: 40, height: 40, color: '#10b981', margin: '0 auto 10px' }} />
          <p style={{ fontSize: 14, fontWeight: 600, color: '#4a5568' }}>Nenhuma novidade</p>
          <p style={{ fontSize: 13, color: '#a0aec0', marginTop: 2 }}>Tudo conforme planejado</p>
        </div>
      ) : (
        <div>
          {items.map(item => {
            const cfg = iconConfig[item.type] || iconConfig.update;
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 transition-colors duration-100 cursor-pointer"
                style={{ padding: '12px 20px', borderBottom: '1px solid #f9fafb' }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#f9fafb'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
              >
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{ width: 32, height: 32, borderRadius: 8, background: cfg.bg }}
                >
                  <cfg.Icon style={{ width: 16, height: 16, color: cfg.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate" style={{ fontSize: 13, fontWeight: 600, color: '#0d1829' }}>{item.title}</p>
                  <p className="truncate" style={{ fontSize: 12, color: '#a0aec0', marginTop: 1 }}>{item.subtitle}</p>
                </div>
                <span className="shrink-0" style={{ fontSize: 12, color: '#a0aec0', fontVariantNumeric: 'tabular-nums' }}>
                  {relativeTime(item.date)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
