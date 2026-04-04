import { Link } from 'react-router-dom';
import { relativeTime } from '@/lib/relativeTime';
import { CheckCircle2, Phone, Layers, Activity, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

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

const typeConfig: Record<string, {
  bg: string;
  Icon: typeof Layers;
  color: string;
  label: string;
}> = {
  update: { bg: 'hsl(var(--secondary))', Icon: Layers, color: 'hsl(var(--muted-foreground))', label: 'Atualização' },
  stage:  { bg: 'hsl(var(--status-success) / 0.08)', Icon: CheckCircle2, color: 'hsl(var(--status-success))', label: 'Etapa concluída' },
  call:   { bg: 'hsl(var(--status-info) / 0.08)', Icon: Phone, color: 'hsl(var(--status-info))', label: 'Chamada' },
};

const itemVariants = {
  hidden: { opacity: 0, x: -6 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { type: 'spring', stiffness: 300, damping: 28, delay: i * 0.04 },
  }),
};

export function DashboardActivityFeed({ items }: DashboardActivityFeedProps) {
  return (
    <div className="flex flex-col gap-2 min-h-0">
      <h2 className="text-muted-foreground/60" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', paddingLeft: 2 }}>
        Atividade recente
      </h2>
      <div className="bg-card border border-border overflow-hidden w-full" style={{ borderRadius: 6, minHeight: 200 }}>
        {/* Header */}
        <div
          className="flex items-center justify-between border-b border-border/50"
          style={{ padding: '16px 22px 13px' }}
        >
          <p className="text-foreground" style={{ fontSize: 14, fontWeight: 600 }}>Feed</p>
          <Link
            to="/client/timeline"
            className="group flex items-center gap-1 transition-colors duration-150 text-primary hover:text-primary/80"
            style={{ fontSize: 12, fontWeight: 600 }}
          >
            Ver tudo <ArrowUpRight className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" style={{ width: 12, height: 12 }} />
          </Link>
        </div>

        {items.length === 0 ? (
          <div style={{ padding: '48px 22px', textAlign: 'center' }}>
            <div
              className="flex items-center justify-center mx-auto"
              style={{ width: 48, height: 48, borderRadius: 6, background: 'hsl(var(--secondary))', marginBottom: 14 }}
            >
              <CheckCircle2 style={{ width: 24, height: 24, color: 'hsl(var(--muted-foreground) / 0.4)' }} />
            </div>
            <p className="text-foreground/80" style={{ fontSize: 14, fontWeight: 600 }}>Nenhuma novidade</p>
            <p className="text-muted-foreground/60" style={{ fontSize: 12, marginTop: 4 }}>Tudo conforme o planejado</p>
          </div>
        ) : (
          <div>
            {items.map((item, i) => {
              const cfg = typeConfig[item.type] || { bg: 'hsl(var(--secondary))', Icon: Activity, color: 'hsl(var(--muted-foreground))', label: '' };
              return (
                <motion.div
                  key={item.id}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={itemVariants}
                  className="flex items-start gap-3 transition-colors duration-150 cursor-pointer group hover:bg-accent/40"
                  style={{ padding: '14px 22px', borderBottom: '1px solid hsl(var(--border) / 0.3)' }}
                >
                  <div
                    className="flex items-center justify-center shrink-0 mt-0.5"
                    style={{ width: 34, height: 34, borderRadius: 6, background: cfg.bg }}
                  >
                    <cfg.Icon style={{ width: 15, height: 15, color: cfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* Type label */}
                    <span className="text-muted-foreground/50" style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {cfg.label}
                    </span>
                    <p className="truncate text-foreground" style={{ fontSize: 13, fontWeight: 600, marginTop: 1 }}>
                      {item.title}
                    </p>
                    <p className="text-muted-foreground/60" style={{ fontSize: 11, marginTop: 1 }}>{item.subtitle}</p>
                  </div>
                  <span className="shrink-0 text-muted-foreground/50 mt-1" style={{ fontSize: 10, whiteSpace: 'nowrap' }}>
                    {relativeTime(item.date)}
                  </span>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
