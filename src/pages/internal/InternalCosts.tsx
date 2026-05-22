import { useState, useMemo, useEffect, useCallback } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { formatCurrency } from '@/lib/utils';
import { EmptyState } from '@/components/EmptyState';
import { useIsMobile } from '@/hooks/use-mobile';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { EditCostDialog } from '@/components/EditCostDialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Cost, CostCategory, CostStatus } from '@/types';
import { CostHeroPanel } from '@/components/costs/CostHeroPanel';
import { ProjectCostAccordion } from '@/components/costs/ProjectCostAccordion';
import { exportCostsPdf } from '@/components/costs/CostPdfExport';
import { InternalPageHeader } from '@/components/internal/InternalPageHeader';
import { DollarSign, Search, X, Download, FileText } from 'lucide-react';

const statusOptions: { value: CostStatus; label: string }[] = [
  { value: 'pending', label: 'Pendente' },
  { value: 'approved', label: 'Aprovado' },
  { value: 'paid', label: 'Pago' },
];

const categoryOptions: { value: CostCategory; label: string }[] = [
  { value: 'material', label: 'Material' },
  { value: 'labor', label: 'Mão de Obra' },
  { value: 'equipment', label: 'Equipamento' },
  { value: 'subcontract', label: 'Subcontrato' },
  { value: 'other', label: 'Outro' },
];

const InternalCosts = () => {
  const { projects, costs } = useProjectStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [editingCost, setEditingCost] = useState<Cost | null>(null);
  const [statusFilter, setStatusFilter] = useState<CostStatus | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CostCategory | null>(null);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState<string | null>(null);
  const [vendorFilter, setVendorFilter] = useState<string | null>(null);
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  const hasFilters = statusFilter !== null || categoryFilter !== null || search.length > 0 || projectFilter !== null || vendorFilter !== null;

  const filteredCosts = useMemo(() => {
    const q = search.toLowerCase();
    return costs.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (categoryFilter && c.category !== categoryFilter) return false;
      if (vendorFilter !== null) {
        const vendor = c.vendor?.trim() || '';
        if (vendorFilter === '' && vendor !== '') return false;
        if (vendorFilter !== '' && vendor !== vendorFilter) return false;
      }
      if (q && !c.description.toLowerCase().includes(q) && !(c.vendor || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [costs, statusFilter, categoryFilter, search, vendorFilter]);

  const projectsWithCosts = useMemo(() => {
    let base = projects;
    if (projectFilter) base = projects.filter((p) => p.id === projectFilter);

    const mapped = base.map((project) => {
      const projectCosts = filteredCosts.filter((c) => c.projectId === project.id);
      const pending = projectCosts.filter((c) => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
      const approved = projectCosts.filter((c) => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
      const paid = projectCosts.filter((c) => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
      const total = pending + approved + paid;
      const budgetPct = project.budget > 0 ? (total / project.budget) * 100 : 0;
      return { project, costs: projectCosts, pending, approved, paid, total, budgetPct };
    });

    const hasContentFilters = statusFilter !== null || categoryFilter !== null || search.length > 0 || vendorFilter !== null;
    const visible = hasContentFilters ? mapped.filter((p) => p.costs.length > 0) : mapped;
    return visible.sort((a, b) => {
      if (a.costs.length > 0 && b.costs.length === 0) return -1;
      if (a.costs.length === 0 && b.costs.length > 0) return 1;
      if (a.costs.length > 0 && b.costs.length > 0) return b.total - a.total;
      return a.project.name.localeCompare(b.project.name);
    });
  }, [projects, filteredCosts, projectFilter, statusFilter, categoryFilter, search, vendorFilter]);

  useEffect(() => {
    if (projectsWithCosts.length > 0) {
      const firstWithCosts = projectsWithCosts.find((p) => p.costs.length > 0);
      setExpandedProjects((prev) => {
        if (projectFilter) return new Set(projectsWithCosts.map((p) => p.project.id));
        if (firstWithCosts && prev.size === 0) return new Set([firstWithCosts.project.id]);
        return prev;
      });
    }
  }, [projectsWithCosts, projectFilter]);

  const totalFilteredCosts = filteredCosts.length;
  const totalProjectsWithCosts = projectsWithCosts.length;
  const projectCountWithCosts = projects.filter(p => costs.some(c => c.projectId === p.id)).length;

  function toggleProject(id: string) {
    setExpandedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearFilters() {
    setStatusFilter(null);
    setCategoryFilter(null);
    setSearch('');
    setProjectFilter(null);
    setVendorFilter(null);
  }

  function exportCSV() {
    const header = 'Projeto,Descrição,Categoria,Fornecedor,Status,Valor,Data\n';
    const rows = filteredCosts.map((c) => {
      const proj = projects.find((p) => p.id === c.projectId);
      return `"${proj?.name || ''}","${c.description}","${c.category}","${c.vendor || ''}","${c.status}","${c.amount}","${c.date}"`;
    }).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `custos-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const handleVendorDrillDown = useCallback((vendor: string) => {
    setVendorFilter(prev => prev === vendor ? null : vendor);
    // Expand all projects when drilling down
    setExpandedProjects(new Set(projects.map(p => p.id)));
  }, [projects]);

  return (
    <div className="internal-page">
      <InternalPageHeader
        eyebrow="Financeiro"
        title="Custos e compras"
        description="Controle de lançamentos, aprovações, fornecedores e consumo por obra."
        stats={[
          { label: costs.length === 1 ? 'lançamento' : 'lançamentos', value: costs.length },
          { label: projectCountWithCosts === 1 ? 'projeto' : 'projetos', value: projectCountWithCosts },
          ...(costs.filter((cost) => cost.status === 'pending').length > 0
            ? [{ label: 'pendentes', value: costs.filter((cost) => cost.status === 'pending').length, tone: 'warning' as const }]
            : []),
        ]}
        actions={costs.length > 0 && (
          <>
            <Button variant="outline" size="sm" className="text-xs gap-1.5 h-8" onClick={exportCSV}>
              <Download className="h-3 w-3" /> CSV
            </Button>
            <Button variant="outline" size="sm" className="text-xs gap-1.5 h-8" onClick={() => exportCostsPdf(costs, projects)}>
              <FileText className="h-3 w-3" /> PDF
            </Button>
          </>
        )}
      />

      {/* Hero Panel */}
      {costs.length > 0 && (
        <CostHeroPanel
          costs={costs}
          projectCount={projectCountWithCosts}
          onVendorDrillDown={handleVendorDrillDown}
        />
      )}

      {/* Filters */}
      {costs.length > 0 && (
        <div className="rounded-[6px] border border-border bg-card shadow-card p-3 space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[220px] max-w-[400px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
              <Input
                type="text"
                placeholder="Buscar custo ou fornecedor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-10 text-sm bg-secondary/60 border-border hover:bg-secondary focus:bg-card"
              />
            </div>
            <Select value={projectFilter || '__all__'} onValueChange={(v) => setProjectFilter(v === '__all__' ? null : v)}>
              <SelectTrigger className="w-[220px] h-10 text-sm bg-secondary/60 border-border hover:bg-secondary">
                <SelectValue placeholder="Todos os projetos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Todos os projetos</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasFilters && (
              <span className="text-xs text-muted-foreground ml-auto font-mono-data">
                {totalFilteredCosts} {totalFilteredCosts === 1 ? 'custo' : 'custos'} em {totalProjectsWithCosts} {totalProjectsWithCosts === 1 ? 'projeto' : 'projetos'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-border/60">
            <span className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em] mr-1.5">Status</span>
            {statusOptions.map((opt) => (
              <Badge
                key={opt.value}
                variant="outline"
                className={`cursor-pointer select-none transition-colors text-[11px] px-2.5 py-1 ${
                  statusFilter === opt.value
                    ? 'bg-foreground text-background border-foreground hover:bg-foreground'
                    : 'hover:border-foreground/30 hover:bg-accent'
                }`}
                onClick={() => setStatusFilter((prev) => (prev === opt.value ? null : opt.value))}
              >
                {opt.label}
              </Badge>
            ))}
            <span className="w-px h-4 bg-border mx-2" aria-hidden />
            <span className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em] mr-1.5">Categoria</span>
            {categoryOptions.map((opt) => (
              <Badge
                key={opt.value}
                variant="outline"
                className={`cursor-pointer select-none transition-colors text-[11px] px-2.5 py-1 ${
                  categoryFilter === opt.value
                    ? 'bg-foreground text-background border-foreground hover:bg-foreground'
                    : 'hover:border-foreground/30 hover:bg-accent'
                }`}
                onClick={() => setCategoryFilter((prev) => (prev === opt.value ? null : opt.value))}
              >
                {opt.label}
              </Badge>
            ))}
            {vendorFilter !== null && (
              <>
                <span className="w-px h-4 bg-border mx-2" aria-hidden />
                <Badge variant="default" className="text-[11px] px-2.5 py-1 gap-1">
                  Fornecedor: {vendorFilter || 'Sem fornecedor'}
                  <button onClick={() => setVendorFilter(null)} className="ml-0.5 hover:opacity-70"><X className="h-2.5 w-2.5" /></button>
                </Badge>
              </>
            )}
            {hasFilters && (
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground gap-1 h-7 ml-1" onClick={clearFilters}>
                <X className="h-3 w-3" /> Limpar
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      {projectsWithCosts.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title={hasFilters ? 'Nenhum custo encontrado' : 'Nenhum custo registrado'}
          description={hasFilters ? 'Tente alterar os filtros ou a busca.' : 'Os custos aparecerão aqui quando forem adicionados aos projetos.'}
          actionLabel={hasFilters ? 'Limpar filtros' : 'Ver projetos'}
          onAction={hasFilters ? clearFilters : () => navigate('/internal/projects')}
        />
      ) : (
        <div className="space-y-5">
          {projectsWithCosts.map(({ project, costs: projectCosts, pending, approved, paid, total, budgetPct }, index) => (
            <ProjectCostAccordion
              key={project.id}
              project={project}
              costs={projectCosts}
              pending={pending}
              approved={approved}
              paid={paid}
              total={total}
              budgetPct={budgetPct}
              isExpanded={expandedProjects.has(project.id)}
              onToggle={() => toggleProject(project.id)}
              onEditCost={setEditingCost}
              isMobile={isMobile}
              index={index}
            />
          ))}
        </div>
      )}

      <EditCostDialog cost={editingCost} open={!!editingCost} onOpenChange={(open) => !open && setEditingCost(null)} />
    </div>
  );
};

export default InternalCosts;
