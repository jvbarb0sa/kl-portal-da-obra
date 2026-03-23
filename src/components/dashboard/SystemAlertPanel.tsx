import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SystemAlert {
  message: string;
  context: string;
  action?: string;
  href?: string;
}

interface SystemAlertPanelProps {
  alerts: SystemAlert[];
}

export function SystemAlertPanel({ alerts }: SystemAlertPanelProps) {
  if (alerts.length === 0) {
    return (
      <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-500/5 border border-emerald-200/60 dark:border-emerald-500/15 px-5 py-4 mb-6 flex items-center gap-3">
        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <div>
          <p className="text-[13px] font-bold text-emerald-700 dark:text-emerald-400">
            Sistema operacional — tudo dentro do planejado
          </p>
          <p className="text-[11px] text-emerald-600/70 dark:text-emerald-400/60 mt-0.5">
            Nenhuma ação pendente neste momento
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-amber-50/90 dark:bg-amber-500/5 border-l-[3px] border-l-amber-500 border border-amber-200/60 dark:border-amber-500/15 px-5 py-4 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-amber-700 dark:text-amber-400">
          Atenção necessária — {alerts.length} {alerts.length === 1 ? 'item' : 'itens'}
        </p>
      </div>
      <div className="space-y-2.5">
        {alerts.map((alert, i) => (
          <div key={i} className="flex items-start gap-3 pl-1">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-semibold text-amber-900/90 dark:text-amber-300">
                {alert.message}
              </p>
              <p className="text-[11px] text-amber-700/60 dark:text-amber-400/50 mt-0.5">
                {alert.context}
              </p>
            </div>
            {alert.href && alert.action && (
              <Link
                to={alert.href}
                className="text-[10.5px] font-bold text-amber-700 dark:text-amber-400 hover:text-amber-900 whitespace-nowrap flex items-center gap-1 shrink-0 mt-0.5"
              >
                {alert.action}
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
