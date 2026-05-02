import { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { useProjectStore } from '@/stores/projectStore';
import { useIsMobile } from '@/hooks/use-mobile';
import { EmptyState } from '@/components/EmptyState';
import { EditCostDialog } from '@/components/EditCostDialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CostsAlertStrip } from '@/components/costs/CostsAlertStrip';
import { CostsKpiStrip } from '@/components/costs/CostsKpiStrip';
import { CostsChartsPanel } from '@/components/costs/CostsChartsPanel';
import { CostsFlatTable } from '@/components/costs/CostsFlatTable';
import { RegisterCostDialog } from '@/components/costs/RegisterCostDialog';
import { exportCostsPdf } from '@/components/costs/CostPdfExport';
import type { Cost, CostCategory, CostStatus } from '@/types';
import { DollarSign, Search, X, Download, FileText, Plus, SlidersHorizontal } from 'lucide-react';

const STATUS_LABELS: Record<CostStatus, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  paid: 'Pago',
};

const CATEGORY_LABELS: Record<CostCategory, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subcontrato',
  other: 'Outro',
};

const VALID_STATUS = new Set<CostStatus>(['pending', 'approved', 'paid']);
const VALID_CATEGORY = new Set<CostCategory>(['material', 'labor', 'equipment', 'subcontract', 'other']);

const InternalCosts = () => {
  const { projects, costs } = useProjectStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [editingCost, setEditingCost] = useState<Cost | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [groupByProject, setGroupByProject] = useState(false);

  // ── URL-synced filters ──
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = (() => {
    const v = searchParams.get('status');
    return v && VALID_STATUS.has(v as CostStatus) ? (v as CostStatus) : null;
  })();
  const categoryFilter = (() => {
    const v = searchParams.get('category');
    return v && VALID_CATEGORY.has(v as CostCategory) ? (v as CostCategory) : null;
  })();
  const projectFilter = searchParams.get('project') || null;
  const vendorFilter = searchParams.get('vendor');
  const search = searchParams.get('q') || '';

  const updateParam = useCallback((key: string, value: string | null) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const setStatusFilter = (s: CostStatus | null) => updateParam('status', s);
  const setCategoryFilter = (c: CostCategory | null) => updateParam('category', c);
  const setProjectFilter = (p: string | null) => updateParam('project', p);
  const setVendorFilter = (v: string | null) => updateParam('vendor', v);
  const setSearch = (q: string) => updateParam('q', q.trim() ? q : null);

  const hasFilters =
    statusFilter !== null ||
    categoryFilter !== null ||
    search.length > 0 ||
    projectFilter !== null ||
    vendorFilter !== null;

  // ── Filtering ──
  const filteredCosts = useMemo(() => {
    const q = search.toLowerCase();
    return costs.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (categoryFilter && c.category !== categoryFilter) return false;
      if (projectFilter && c.projectId !== projectFilter) return false;
      if (vendorFilter !== null) {
        const vendor = c.vendor?.trim() || '';
        if (vendorFilter === '' && vendor !== '') return false;
        if (vendorFilter !== '' && vendor !== vendorFilter) return false;
      }
      if (q && !c.description.toLowerCase().includes(q) && !(c.vendor || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [costs, statusFilter, categoryFilter, projectFilter, vendorFilter, search]);

  // ── Toggle handlers ──
  const toggleStatus = (s: CostStatus) => setStatusFilter(statusFilter === s ? null : s);
  const toggleCategory = (c: CostCategory) => setCategoryFilter(categoryFilter === c ? null : c);
  const toggleVendor = (v: string) => setVendorFilter(vendorFilter === v ? null : v);

  function clearFilters() {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      ['status', 'category', 'project', 'vendor', 'q'].forEach(k => next.delete(k));
      return next;
    }, { replace: true });
  }

  // ── Exports respect the active filter ──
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

  function exportPDF() {
    const includedProjectIds = new Set(filteredCosts.map(c => c.projectId));
    const includedProjects = projects.filter(p => includedProjectIds.has(p.id));
    exportCostsPdf(filteredCosts, includedProjects);
  }

  // Close register dialog if costs/projects load
  useEffect(() => {
    if (registerOpen && projects.length === 0) setRegisterOpen(false);
  }, [registerOpen, projects.length]);

  const filteredCount = filteredCosts.length;
  const totalCount = costs.length;
  const filterHint = hasFilters
    ? `${filteredCount} de ${totalCount} ${totalCount === 1 ? 'custo' : 'custos'}`
    : `${totalCount} ${totalCount === 1 ? 'custo' : 'custos'}`;

  // ── Empty state ──
  if (costs.length === 0) {
    return (
      <div className="p-5 md:p-7 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[22px] font-semibold text-foreground">Custos e Compras</h1>
            <p className="text-[12.5px] text-muted-foreground mt-0.5">Controle financeiro consolidado</p>
          </div>
          <Button size="sm" className="gap-1.5" onClick={() => setRegisterOpen(true)} disabled={projects.length === 0}>
            <Plus className="h-3.5 w-3.5" /> Registrar custo
          </Button>
        </div>
        <EmptyState
          icon={DollarSign}
          title="Nenhum custo registrado"
          description="Os custos são lançados dentro do Painel Financeiro de cada projeto."
          actionLabel="Ver projetos"
          onAction={() => navigate('/internal/projects')}
        />
        <RegisterCostDialog open={registerOpen} onOpenChange={setRegisterOpen} projects={projects} preselectedProjectId={projectFilter} />
      </div>
    );
  }

  return (
    <div className="p-5 md:p-7 space-y-5">
      {/* ── Sticky header with persistent CTA ── */}
      <div className="sticky top-0 z-20 -mx-5 md:-mx-7 px-5 md:px-7 py-3 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <h1 className="font-display text-[20px] md:text-[22px] font-semibold text-foreground leading-tight">Custos e Compras</h1>
            <p className="text-[12px] text-muted-foreground mt-0.5">{filterHint}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="text-[11px] gap-1.5 h-8" onClick={exportCSV}>
              <Download className="h-3 w-3" /> CSV
            </Button>
            <Button variant="outline" size="sm" className="text-[11px] gap-1.5 h-8" onClick={exportPDF}>
              <FileText className="h-3 w-3" /> PDF
            </Button>
            <Button size="sm" className="gap-1.5 h-8 active:translate-y-[1px] transition-transform duration-[120ms]" onClick={() => setRegisterOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Registrar custo
            </Button>
          </div>
        </div>
      </div>

      {/* ── Conditional alert strip ── */}
      <CostsAlertStrip costs={costs} onFilterStatus={(s) => setStatusFilter(s)} />

      {/* ── KPI strip — contextual to current filters ── */}
      <CostsKpiStrip
        costs={filteredCosts}
        allCosts={costs}
        statusFilter={statusFilter}
        onToggleStatus={toggleStatus}
        totalLabel={hasFilters ? 'Total no filtro' : 'Total geral'}
        totalHint={hasFilters ? `Limpe filtros para ver tudo` : undefined}
      />

      {/* ── Filters row ── */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[220px] max-w-[360px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar descrição ou fornecedor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-[13px] border-border/80 bg-background"
            />
          </div>
          <Select value={projectFilter || '__all__'} onValueChange={(v) => setProjectFilter(v === '__all__' ? null : v)}>
            <SelectTrigger className="w-[200px] h-9 text-[13px]">
              <SelectValue placeholder="Todos os projetos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos os projetos</SelectItem>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1.5 ml-auto">
            {(['material', 'labor', 'equipment', 'subcontract', 'other'] as CostCategory[]).map((cat) => (
              <Badge
                key={cat}
                variant={categoryFilter === cat ? 'default' : 'outline'}
                className="cursor-pointer select-none transition-[border-color,background-color] duration-[120ms] ease-out text-[10.5px] px-2 py-0.5"
                onClick={() => toggleCategory(cat)}
              >
                {CATEGORY_LABELS[cat]}
              </Badge>
            ))}
          </div>
        </div>

        {/* Active-filter summary chips */}
        {hasFilters && (
          <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
            <SlidersHorizontal className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Filtros ativos:</span>
            {statusFilter && (
              <Badge variant="secondary" className="text-[10.5px] gap-1 px-2 py-0.5">
                {STATUS_LABELS[statusFilter]}
                <button onClick={() => setStatusFilter(null)}><X className="h-2.5 w-2.5" /></button>
              </Badge>
            )}
            {categoryFilter && (
              <Badge variant="secondary" className="text-[10.5px] gap-1 px-2 py-0.5">
                {CATEGORY_LABELS[categoryFilter]}
                <button onClick={() => setCategoryFilter(null)}><X className="h-2.5 w-2.5" /></button>
              </Badge>
            )}
            {projectFilter && (
              <Badge variant="secondary" className="text-[10.5px] gap-1 px-2 py-0.5">
                {projects.find(p => p.id === projectFilter)?.name || projectFilter}
                <button onClick={() => setProjectFilter(null)}><X className="h-2.5 w-2.5" /></button>
              </Badge>
            )}
            {vendorFilter !== null && (
              <Badge variant="secondary" className="text-[10.5px] gap-1 px-2 py-0.5">
                {vendorFilter || 'Sem fornecedor'}
                <button onClick={() => setVendorFilter(null)}><X className="h-2.5 w-2.5" /></button>
              </Badge>
            )}
            {search && (
              <Badge variant="secondary" className="text-[10.5px] gap-1 px-2 py-0.5">
                "{search}"
                <button onClick={() => setSearch('')}><X className="h-2.5 w-2.5" /></button>
              </Badge>
            )}
            <Button variant="ghost" size="sm" className="text-[10.5px] text-muted-foreground gap-1 h-6 px-1.5" onClick={clearFilters}>
              Limpar tudo
            </Button>
          </div>
        )}
      </div>

      {/* ── Bipartite analytics panel ── */}
      <CostsChartsPanel
        costs={filteredCosts}
        categoryFilter={categoryFilter}
        vendorFilter={vendorFilter}
        onToggleCategory={toggleCategory}
        onToggleVendor={toggleVendor}
      />

      {/* ── Flat table (with optional grouping) ── */}
      <CostsFlatTable
        costs={filteredCosts}
        projects={projects}
        groupByProject={groupByProject}
        onToggleGroup={() => setGroupByProject(g => !g)}
        onEditCost={setEditingCost}
        onProjectClick={(id) => setProjectFilter(id)}
        isMobile={isMobile}
      />

      <EditCostDialog cost={editingCost} open={!!editingCost} onOpenChange={(open) => !open && setEditingCost(null)} />
      <RegisterCostDialog open={registerOpen} onOpenChange={setRegisterOpen} projects={projects} preselectedProjectId={projectFilter} />
    </div>
  );
};

export default InternalCosts;
