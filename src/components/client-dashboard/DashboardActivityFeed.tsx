import { Link } from 'react-router-dom';
import { relativeTime } from '@/lib/relativeTime';
import { CheckCircle2, Phone, Activity, Layers } from 'lucide-react';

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

const iconConfig: Record<string, { bg: string; Icon: typeof Layers; color: string; hoverBorder: string }> = {
  update: { bg: '#f0fdf4', Icon: Layers, color: '#10b981', hoverBorder: '#10b981' },
  stage:  { bg: '#f0fdf4', Icon: CheckCircle2, color: '#10b981', hoverBorder: '#10b981' },
  call:   { bg: '#eff6ff', Icon: Phone, color: '#3b82f6', hoverBorder: '#3b82f6' },
};

export function DashboardActivityFeed({ items }: DashboardActivityFeedProps) {
  return (
    <div className="flex flex-col gap-2 min-h-0">
      <h2 style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#a0aec0', letterSpacing: '0.07em', paddingLeft: 2 }}>
        Atividade recente
      </h2>
      <div className="bg-white overflow-hidden w-full" style={{ border: '1px solid #e2e8f0', borderRadius: 14, minHeight: 200 }}>
        {/* Header */}
        <div
          className="flex items-center justify-between"
          style={{ padding: '18px 22px 14px', borderBottom: '1px solid #f1f5f9' }}
        >
          <p style={{ fontSize: 15, fontWeight: 600, color: '#0d1829' }}>Feed</p>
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
          <div style={{ padding: '48px 22px', textAlign: 'center' }}>
            <div
              className="flex items-center justify-center mx-auto"
              style={{ width: 48, height: 48, borderRadius: 14, background: '#f0fdf4', marginBottom: 14 }}
            >
              <CheckCircle2 style={{ width: 24, height: 24, color: '#10b981' }} />
            </div>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#4a5568' }}>Nenhuma novidade</p>
            <p style={{ fontSize: 12, color: '#a0aec0', marginTop: 4 }}>Tudo conforme o planejado</p>
          </div>
        ) : (
          <div>
            {items.map(item => {
              const cfg = iconConfig[item.type] || { bg: '#f4f6f9', Icon: Activity, color: '#718096', hoverBorder: '#718096' };
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 transition-all duration-150 cursor-pointer group"
                  style={{ padding: '14px 22px', borderBottom: '1px solid #f9fafb', borderLeft: '2px solid transparent' }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.background = '#f9fafb';
                    el.style.borderLeftColor = cfg.hoverBorder;
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.background = 'transparent';
                    el.style.borderLeftColor = 'transparent';
                  }}
                >
                  <div
                    className="flex items-center justify-center shrink-0"
                    style={{ width: 36, height: 36, borderRadius: 10, background: cfg.bg }}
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
    </div>
  );
}
