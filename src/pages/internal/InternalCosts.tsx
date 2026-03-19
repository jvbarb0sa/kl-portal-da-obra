import { costs, projects, getProjectStages } from '@/data/mock';
import { formatCurrency } from '@/lib/utils';
import { StatusBadge } from '@/components/StatusBadge';
import { format } from 'date-fns';
import { stages } from '@/data/mock';

const costCategoryLabel: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subcontrato',
  other: 'Outro',
};

const InternalCosts = () => {
  const totalPending = costs.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
  const totalApproved = costs.filter(c => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
  const totalPaid = costs.filter(c => c.status === 'paid').reduce((s, c) => s + c.amount, 0);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Custos e Compras</h1>
        <p className="text-sm text-muted-foreground mt-1">Controle financeiro de todos os projetos</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Pendente', value: totalPending, className: 'text-status-cooling' },
          { label: 'Aprovado', value: totalApproved, className: 'text-status-active' },
          { label: 'Pago', value: totalPaid, className: 'text-foreground' },
        ].map((item) => (
          <div key={item.label} className="panel p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">{item.label}</p>
            <p className={`text-pipeline-value font-display ${item.className}`}>
              R$ {(item.value / 1000).toFixed(0)}k
            </p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="panel">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Descrição</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Projeto</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Categoria</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Fornecedor</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Status</th>
                <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Valor</th>
                <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {costs.map((cost) => {
                const project = projects.find(p => p.id === cost.projectId);
                return (
                  <tr key={cost.id} className="hover:bg-accent/40 transition-colors">
                    <td className="px-5 py-3 text-sm text-foreground">{cost.description}</td>
                    <td className="px-5 py-3 text-sm text-muted-foreground">{project?.name || '—'}</td>
                    <td className="px-5 py-3 text-sm text-muted-foreground">{costCategoryLabel[cost.category]}</td>
                    <td className="px-5 py-3 text-sm text-muted-foreground">{cost.vendor || '—'}</td>
                    <td className="px-5 py-3"><StatusBadge status={cost.status} /></td>
                    <td className="px-5 py-3 text-right font-mono-data text-sm text-foreground">
                      R$ {cost.amount.toLocaleString('pt-BR')}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-data text-sm text-muted-foreground">
                      {format(new Date(cost.date), 'dd/MM/yy')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InternalCosts;
