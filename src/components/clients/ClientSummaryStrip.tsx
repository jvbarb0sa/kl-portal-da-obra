import { Building2, HardHat, AlertTriangle } from 'lucide-react';

interface Props {
  totalClients: number;
  totalProjects: number;
  clientsWithoutProject: number;
}

function Stat({ icon: Icon, label, value, accent }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number; accent?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`h-9 w-9 rounded-[6px] flex items-center justify-center shrink-0 ${accent ? 'bg-destructive/10' : 'bg-primary/10'}`}>
        <Icon className={`h-4 w-4 ${accent ? 'text-destructive' : 'text-primary'}`} />
      </div>
      <div>
        <p className="text-lg font-bold leading-none tabular-nums text-foreground">{value}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
      </div>
    </div>
  );
}

export function ClientSummaryStrip({ totalClients, totalProjects, clientsWithoutProject }: Props) {
  return (
    <div className="surface-support flex flex-wrap items-center gap-8 px-5 py-4">
      <Stat icon={Building2} label="Empresas cadastradas" value={totalClients} />
      <div className="h-8 w-px bg-border hidden sm:block" />
      <Stat icon={HardHat} label="Projetos vinculados" value={totalProjects} />
      <div className="h-8 w-px bg-border hidden sm:block" />
      <Stat icon={AlertTriangle} label="Sem projeto ativo" value={clientsWithoutProject} accent={clientsWithoutProject > 0} />
    </div>
  );
}
