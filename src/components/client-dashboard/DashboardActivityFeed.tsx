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
  update: { bg: 'rgba(16,185,129,0.08)', Icon: Layers, color: '#10b981', hoverBorder: '#10b981' },
  stage:  { bg: 'rgba(16,185,129,0.08)', Icon: CheckCircle2, color: '#10b981', hoverBorder: '#10b981' },
  call:   { bg: 'rgba(59,130,246,0.08)', Icon: Phone, color: '#3b82f6', hoverBorder: '#3b82f6' },
};

export function DashboardActivityFeed({ items }: DashboardActivityFeedProps) {
  return (
    <div className="flex flex-col gap-2 min-h-0">
      <h2 className="text-muted-foreground/60" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', paddingLeft: 2 }}>
        Atividade recente
      </h2>
      <div className="bg-card border border-border overflow-hidden w-full" style={{ borderRadius: 14, minHeight: 200 }}>
        {/* Header */}
        <div
          className="flex items-center justify-between border-b border-border/50"
          style={{ padding: '18px 22px 14px' }}
        >
          <p className="text-foreground" style={{ fontSize: 15, fontWeight: 600 }}>Feed</p>
          <Link
            to="/client/timeline"
            className="group flex items-center gap-1 transition-colors duration-150 text-primary hover:text-primary/80"
            style={{ fontSize: 13, fontWeight: 600 }}
          >
            Ver tudo <span className="transition-transform duration-150 group-hover:translate-x-0.5 inline-block">→</span>
          </Link>
        </div>

        {items.length === 0 ? (
          <div style={{ padding: '48px 22px', textAlign: 'center' }}>
            <div
              className="flex items-center justify-center mx-auto dark:opacity-80"
              style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(16,185,129,0.08)', marginBottom: 14 }}
            >
              <CheckCircle2 style={{ width: 24, height: 24, color: '#10b981' }} />
            </div>
            <p className="text-foreground/80" style={{ fontSize: 14, fontWeight: 600 }}>Nenhuma novidade</p>
            <p className="text-muted-foreground/60" style={{ fontSize: 12, marginTop: 4 }}>Tudo conforme o planejado</p>
          </div>
        ) : (
          <div>
            {items.map(item => {
              const cfg = iconConfig[item.type] || { bg: 'hsl(var(--muted))', Icon: Activity, color: 'hsl(var(--muted-foreground))', hoverBorder: 'hsl(var(--muted-foreground))' };
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 transition-all duration-150 cursor-pointer group hover:bg-accent"
                  style={{ padding: '14px 22px', borderBottom: '1px solid hsl(var(--border) / 0.3)', borderLeft: '2px solid transparent' }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.borderLeftColor = cfg.hoverBorder;
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.borderLeftColor = 'transparent';
                  }}
                >
                  <div
                    className="flex items-center justify-center shrink-0 dark:opacity-80"
                    style={{ width: 36, height: 36, borderRadius: 10, background: cfg.bg }}
                  >
                    <cfg.Icon style={{ width: 16, height: 16, color: cfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-foreground" style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.title}
                    </p>
                    <p className="text-muted-foreground/60" style={{ fontSize: 12, marginTop: 1 }}>{item.subtitle}</p>
                  </div>
                  <span className="shrink-0 text-muted-foreground/60" style={{ fontSize: 11, whiteSpace: 'nowrap', marginLeft: 8 }}>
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
