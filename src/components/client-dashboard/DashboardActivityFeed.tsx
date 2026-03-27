import { Link } from 'react-router-dom';
import { relativeTime } from '@/lib/relativeTime';
import { CheckCircle2, Phone, Activity, Layers, Bell } from 'lucide-react';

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
  update: { bg: '#eff6ff', Icon: Bell, color: '#3b82f6' },
  stage:  { bg: '#f0fdf4', Icon: CheckCircle2, color: '#10b981' },
  call:   { bg: '#fef3c7', Icon: Phone, color: '#f59e0b' },
};

export function DashboardActivityFeed({ items }: DashboardActivityFeedProps) {
  return (
    <div className="bg-white overflow-hidden w-full" style={{ border: '1px solid #e2e8f0', borderRadius: 14 }}>
      {/* Header */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '18px 22px 14px', borderBottom: '1px solid #f1f5f9' }}
      >
        <p style={{ fontSize: 15, fontWeight: 600, color: '#0d1829' }}>Atividade recente</p>
        <Link
          to="/client/timeline"
          className="group flex items-center gap-1 transition-colors duration-150"
          style={{ fontSize: 13, fontWeight: 600, color: '#e8472a' }}
          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#d03d22'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#e8472a'; }}
        >
          Ver tudo <span className="transition-transform duration-150 group-hover:translate-x-0.5 inline-block">→</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div style={{ padding: '40px 22px', textAlign: 'center' }}>
          <CheckCircle2 style={{ width: 36, height: 36, color: '#10b981', margin: '0 auto 10px' }} />
          <p style={{ fontSize: 14, fontWeight: 600, color: '#4a5568' }}>Nenhuma novidade</p>
          <p style={{ fontSize: 12, color: '#a0aec0', marginTop: 2 }}>Tudo conforme o planejado</p>
        </div>
      ) : (
        <div>
          {items.map(item => {
            const cfg = iconConfig[item.type] || { bg: '#f4f6f9', Icon: Activity, color: '#718096' };
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 transition-colors duration-100 cursor-pointer"
                style={{ padding: '13px 22px', borderBottom: '1px solid #f9fafb' }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#f9fafb'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
              >
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{ width: 34, height: 34, borderRadius: 8, background: cfg.bg }}
                >
                  <cfg.Icon style={{ width: 16, height: 16, color: cfg.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate" style={{ fontSize: 13, fontWeight: 600, color: '#0d1829', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.title}
                  </p>
                  <p style={{ fontSize: 12, color: '#a0aec0', marginTop: 1 }}>{item.subtitle}</p>
                </div>
                <span className="shrink-0" style={{ fontSize: 11, color: '#a0aec0', whiteSpace: 'nowrap', marginLeft: 8 }}>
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
