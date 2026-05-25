import { Link } from 'react-router-dom';
import { relativeTime } from '@/lib/relativeTime';
import { CheckCircle2, Phone, Layers, Activity, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { OperationalSurface, SectionBar } from '@/components/operational/OperationalPrimitives';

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
  Icon: typeof Layers;
  iconClass: string;
  label: string;
}> = {
  update: { Icon: Layers, iconClass: 'text-muted-foreground', label: 'Atualização' },
  stage:  { Icon: CheckCircle2, iconClass: 'text-[hsl(var(--status-success))]', label: 'Etapa concluída' },
  call:   { Icon: Phone, iconClass: 'text-[hsl(var(--status-info))]', label: 'Chamada' },
};

const itemVariants = {
  hidden: { opacity: 0, x: -6 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { type: 'spring', stiffness: 300, damping: 28, delay: i * 0.02 },
  }),
};

export function DashboardActivityFeed({ items }: DashboardActivityFeedProps) {
  return (
    <OperationalSurface>
      <SectionBar
        title="Atividade recente"
        meta={items.length > 0 ? `${items.length} atualizações` : 'sem novidade'}
        action={
          <Link
            to="/client/timeline"
            className="group flex items-center gap-1 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Ver tudo <ArrowUpRight className="h-3 w-3 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        }
      />

        {items.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <CheckCircle2 className="h-5 w-5 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-[13px] font-semibold text-foreground/80">Nenhuma novidade</p>
            <p className="text-[11px] text-muted-foreground/70 mt-1">Tudo conforme o planejado</p>
          </div>
        ) : (
          <ul>
            {items.map((item, i) => {
              const cfg = typeConfig[item.type] || { Icon: Activity, iconClass: 'text-muted-foreground', label: '' };
              return (
                <motion.li
                  key={item.id}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={itemVariants}
                  className="flex items-start gap-3 px-5 py-3 border-b border-border/40 last:border-b-0 hover:bg-accent/40 transition-colors duration-150 cursor-pointer"
                >
                  <cfg.Icon className={`h-4 w-4 shrink-0 mt-[2px] ${cfg.iconClass}`} strokeWidth={1.8} />
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-medium text-muted-foreground/70">
                      {cfg.label}
                    </span>
                    <p className="truncate text-[13px] font-medium text-foreground mt-0.5">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground/70 mt-0.5">{item.subtitle}</p>
                  </div>
                  <span className="shrink-0 text-[10px] text-muted-foreground/60 mt-1 whitespace-nowrap">
                    {relativeTime(item.date)}
                  </span>
                </motion.li>
              );
            })}
          </ul>
        )}
    </OperationalSurface>
  );
}
