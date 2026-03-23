import { Zap, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface NextAction {
  label: string;
  description: string;
  href: string;
}

interface NextActionBlockProps {
  action: NextAction;
}

export function NextActionBlock({ action }: NextActionBlockProps) {
  return (
    <Link
      to={action.href}
      className="group block rounded-xl border-2 border-dashed border-foreground/10 hover:border-foreground/25 bg-accent/30 hover:bg-accent/50 px-5 py-4 mb-6 transition-all duration-200"
    >
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-foreground/[0.06] flex items-center justify-center shrink-0 group-hover:bg-foreground/10 transition-colors">
          <Zap className="h-4 w-4 text-foreground/50 group-hover:text-foreground/70" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground/50 mb-0.5">
            Próxima ação recomendada
          </p>
          <p className="text-[13.5px] font-bold text-foreground">
            {action.label}
          </p>
          <p className="text-[11.5px] text-muted-foreground/60 mt-0.5">
            {action.description}
          </p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-foreground/50 transition-all group-hover:translate-x-0.5 shrink-0" />
      </div>
    </Link>
  );
}
