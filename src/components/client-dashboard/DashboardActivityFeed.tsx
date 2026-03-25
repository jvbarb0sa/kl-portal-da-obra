import { Bell, CheckCircle2, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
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

const typeIcon = {
  update: Bell,
  stage: CheckCircle2,
  call: Phone,
};

const toneDot = {
  neutral: 'bg-primary',
  positive: 'bg-status-success',
  info: 'bg-status-info',
};

export function DashboardActivityFeed({ items }: DashboardActivityFeedProps) {
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[13px] font-bold uppercase tracking-[0.06em] text-muted-foreground/50">
          Atividade recente
        </h2>
        <Link to="/client/timeline" className="text-[11px] text-primary font-semibold hover:underline">
          Ver tudo
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex items-center gap-2.5 py-3">
          <CheckCircle2 className="h-4 w-4 text-status-success" />
          <p className="text-[12px] text-muted-foreground/60">Nenhuma novidade, tudo conforme o planejado.</p>
        </div>
      ) : (
        <div className="space-y-0">
          {items.map((item, i) => {
            const Icon = typeIcon[item.type];
            return (
              <div
                key={item.id}
                className={cn(
                  'flex items-start gap-3.5 py-3',
                  i < items.length - 1 && 'border-b border-border/40'
                )}
              >
                {/* Timeline dot + line */}
                <div className="flex flex-col items-center pt-0.5">
                  <div className={cn('h-2 w-2 rounded-full shrink-0', toneDot[item.tone])} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-foreground truncate">{item.title}</p>
                  <p className="text-[11px] text-muted-foreground/50 mt-0.5 truncate">{item.subtitle}</p>
                </div>

                {/* Time */}
                <span className="text-[10px] text-muted-foreground/40 font-mono-data tabular-nums shrink-0 pt-0.5">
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
