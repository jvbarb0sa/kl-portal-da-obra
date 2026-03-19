import { useProjectStore } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { format } from 'date-fns';
import { DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const costCategoryLabel: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subcontrato',
  other: 'Outro',
};

const InternalCosts = () => {
  const { projects, costs } = useProjectStore();
  const navigate = useNavigate();
  const projectsWithCosts = projects
    .map((project) => {
      const projectCosts = costs.filter((c) => c.projectId === project.id);
      if (projectCosts.length === 0) return null;
      const pending = projectCosts.filter((c) => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
      const approved = projectCosts.filter((c) => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
      const paid = projectCosts.filter((c) => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
      return { project, costs: projectCosts, pending, approved, paid, total: pending + approved + paid };
    })
    .filter(Boolean) as Array<{
      project: typeof projects[number];
      costs: typeof costs;
      pending: number;
      approved: number;
      paid: number;
      total: number;
    }>;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Custos e Compras</h1>
        <p className="text-sm text-muted-foreground mt-1">Controle financeiro por obra</p>
      </div>

      {projectsWithCosts.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title="Nenhum custo registrado"
          description="Os custos aparecerão aqui quando forem adicionados aos projetos."
          actionLabel="Ver projetos"
          onAction={() => navigate('/internal/projects')}
        />
      ) : (
        <div className="space-y-8">
          {projectsWithCosts.map(({ project, costs: projectCosts, pending, approved, paid, total }) => (
            <div key={project.id} className="panel">
              {/* Project header */}
              <div className="px-5 pt-5 pb-4 border-b border-border flex items-baseline justify-between">
                <div>
                  <h2 className="font-display text-base font-semibold text-foreground">{project.name}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Orçamento: {formatCurrency(project.budget)} · Gasto total: {formatCurrency(total)}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {projectCosts.length} {projectCosts.length === 1 ? 'item' : 'itens'}
                </span>
              </div>

              {/* Mini summary */}
              <div className="grid grid-cols-3 gap-4 px-5 py-4 border-b border-border">
                {[
                  { label: 'Pendente', value: pending, className: 'text-status-cooling' },
                  { label: 'Aprovado', value: approved, className: 'text-status-active' },
                  { label: 'Pago', value: paid, className: 'text-foreground' },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">{item.label}</p>
                    <p className={`text-lg font-display font-semibold ${item.className}`}>
                      {formatCurrency(item.value)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Descrição</th>
                      <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden sm:table-cell">Categoria</th>
                      <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden md:table-cell">Fornecedor</th>
                      <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Status</th>
                      <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Valor</th>
                      <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden sm:table-cell">Data</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {projectCosts.map((cost) => (
                      <tr key={cost.id} className="hover:bg-accent/40 transition-colors">
                        <td className="px-5 py-3 text-sm text-foreground">{cost.description}</td>
                        <td className="px-5 py-3 text-sm text-muted-foreground hidden sm:table-cell">{costCategoryLabel[cost.category]}</td>
                        <td className="px-5 py-3 text-sm text-muted-foreground hidden md:table-cell">{cost.vendor || '—'}</td>
                        <td className="px-5 py-3"><StatusBadge status={cost.status} /></td>
                        <td className="px-5 py-3 text-right font-mono-data text-sm text-foreground">
                          {formatCurrency(cost.amount)}
                        </td>
                        <td className="px-5 py-3 text-right font-mono-data text-sm text-muted-foreground hidden sm:table-cell">
                          {format(new Date(cost.date), 'dd/MM/yy')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InternalCosts;
