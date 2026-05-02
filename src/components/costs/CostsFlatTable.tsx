import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/utils';
import { CostStatusSelect } from '@/components/CostStatusSelect';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronRight, Pencil, AlertTriangle, ArrowUpDown, Layers, List } from 'lucide-react';
import type { Cost, CostCategory, CostStatus, Project } from '@/types';

const costCategoryLabel: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subcontrato',
  other: 'Outro',
};

const categoryColor: Record<CostCategory, string> = {
  material: 'bg-[hsl(var(--chart-1)/0.1)] text-[hsl(var(--chart-1))]',
  labor: 'bg-[hsl(var(--chart-2)/0.1)] text-[hsl(var(--chart-2))]',
  equipment: 'bg-[hsl(var(--chart-4)/0.1)] text-[hsl(var(--chart-4))]',
  subcontract: 'bg-[hsl(var(--chart-3)/0.1)] text-[hsl(var(--chart-3))]',
  other: 'bg-secondary text-muted-foreground',
};

type SortKey = 'date' | 'amount' | 'description' | 'project' | 'vendor' | 'status';

const STATUS_RANK: Record<CostStatus, number> = { pending: 0, approved: 1, paid: 2 };

interface CostsFlatTableProps {
  costs: Cost[];
  projects: Project[];
  groupByProject: boolean;
  onToggleGroup: () => void;
  onEditCost: (cost: Cost) => void;
  onProjectClick?: (projectId: string) => void;
  isMobile: boolean;
}

function isAnomaly(cost: Cost, costs: Cost[]): boolean {
  const sameCat = costs.filter(c => c.category === cost.category);
  if (sameCat.length < 3) return false;
  const avg = sameCat.reduce((s, c) => s + c.amount, 0) / sameCat.length;
  return cost.amount > avg * 2;
}

/**
 * Flat sortable table with optional grouping by project.
 * Replaces the per-project accordion as the primary structure.
 */
export function CostsFlatTable({
  costs, projects, groupByProject, onToggleGroup, onEditCost, onProjectClick, isMobile,
}: CostsFlatTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [collapsedProjects, setCollapsedProjects] = useState<Set<string>>(new Set());

  const projectMap = useMemo(() => {
    const m: Record<string, Project> = {};
    for (const p of projects) m[p.id] = p;
    return m;
  }, [projects]);

  const sortedCosts = useMemo(() => {
    const dir = sortAsc ? 1 : -1;
    return [...costs].sort((a, b) => {
      switch (sortKey) {
        case 'amount': return (a.amount - b.amount) * dir;
        case 'description': return a.description.localeCompare(b.description) * dir;
        case 'vendor': return (a.vendor || '').localeCompare(b.vendor || '') * dir;
        case 'status': return (STATUS_RANK[a.status] - STATUS_RANK[b.status]) * dir;
        case 'project': return (projectMap[a.projectId]?.name || '').localeCompare(projectMap[b.projectId]?.name || '') * dir;
        case 'date':
        default:
          return (new Date(a.date).getTime() - new Date(b.date).getTime()) * dir;
      }
    });
  }, [costs, sortKey, sortAsc, projectMap]);

  const groupedRows = useMemo(() => {
    if (!groupByProject) return null;
    const map = new Map<string, Cost[]>();
    for (const c of sortedCosts) {
      if (!map.has(c.projectId)) map.set(c.projectId, []);
      map.get(c.projectId)!.push(c);
    }
    return Array.from(map.entries())
      .map(([projectId, items]) => ({
        project: projectMap[projectId],
        projectId,
        items,
        total: items.reduce((s, c) => s + c.amount, 0),
      }))
      .sort((a, b) => b.total - a.total);
  }, [sortedCosts, groupByProject, projectMap]);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(false); }
  };

  const toggleProject = (id: string) => {
    setCollapsedProjects(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const SortHeader = ({ label, field, align = 'left' }: { label: string; field: SortKey; align?: 'left' | 'right' }) => (
    <button
      onClick={() => handleSort(field)}
      className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors ${
        align === 'right' ? 'justify-end w-full' : ''
      }`}
    >
      {label}
      <ArrowUpDown className={`h-3 w-3 ${sortKey === field ? 'opacity-100 text-foreground' : 'opacity-40'}`} />
    </button>
  );

  if (sortedCosts.length === 0) {
    return (
      <div className="panel p-10 text-center">
        <p className="text-sm text-muted-foreground">Nenhum custo corresponde aos filtros atuais.</p>
      </div>
    );
  }

  // ── Mobile cards ──
  if (isMobile) {
    return (
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-muted/20">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {sortedCosts.length} {sortedCosts.length === 1 ? 'item' : 'itens'}
          </span>
          <Button variant="ghost" size="sm" className="h-7 text-[10px] gap-1" onClick={onToggleGroup}>
            {groupByProject ? <List className="h-3 w-3" /> : <Layers className="h-3 w-3" />}
            {groupByProject ? 'Lista' : 'Por projeto'}
          </Button>
        </div>
        <div className="divide-y divide-border">
          {sortedCosts.map((c) => {
            const proj = projectMap[c.projectId];
            const anomaly = isAnomaly(c, costs);
            return (
              <button
                key={c.id}
                onClick={() => onEditCost(c)}
                className="w-full text-left px-4 py-3 active:bg-muted/40 transition-[background-color] duration-[120ms]"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-[13px] font-medium text-foreground flex-1 leading-snug">{c.description}</p>
                  <p className="font-mono-data text-[13px] font-semibold text-foreground shrink-0">{formatCurrency(c.amount)}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap text-[10px]">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                    c.status === 'pending' ? 'bg-[hsl(var(--status-warning)/0.12)] text-[hsl(var(--status-warning))]' :
                    c.status === 'approved' ? 'bg-[hsl(var(--status-info)/0.12)] text-[hsl(var(--status-info))]' :
                    'bg-[hsl(var(--status-success)/0.12)] text-[hsl(var(--status-success))]'
                  }`}>
                    {c.status === 'pending' ? 'Pendente' : c.status === 'approved' ? 'Aprovado' : 'Pago'}
                  </span>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${categoryColor[c.category]}`}>
                    {costCategoryLabel[c.category]}
                  </span>
                  {anomaly && (
                    <span className="inline-flex items-center gap-1 text-[hsl(var(--status-warning))]">
                      <AlertTriangle className="h-2.5 w-2.5" /> 2x média
                    </span>
                  )}
                  <span className="text-muted-foreground ml-auto font-mono-data">{format(new Date(c.date), 'dd/MM/yy')}</span>
                </div>
                {proj && (
                  <p className="text-[10.5px] text-muted-foreground mt-1 truncate">{proj.name}{c.vendor ? ` · ${c.vendor}` : ''}</p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Desktop table ──
  const renderRow = (c: Cost) => {
    const proj = projectMap[c.projectId];
    const anomaly = isAnomaly(c, costs);
    return (
      <tr
        key={c.id}
        onClick={() => onEditCost(c)}
        className="group border-b border-border last:border-b-0 hover:bg-muted/40 transition-[background-color] duration-[120ms] cursor-pointer"
      >
        <td className="px-4 py-2.5 align-middle">
          <div className="flex items-center gap-2 min-w-0">
            {anomaly && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <AlertTriangle className="h-3.5 w-3.5 text-[hsl(var(--status-warning))] shrink-0" />
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-[10px]">2x acima da média da categoria</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            <span className="text-[12.5px] text-foreground truncate">{c.description}</span>
          </div>
        </td>
        {!groupByProject && (
          <td className="px-4 py-2.5 align-middle">
            <button
              onClick={(e) => { e.stopPropagation(); proj && onProjectClick?.(proj.id); }}
              className="text-[11.5px] text-muted-foreground hover:text-foreground hover:underline truncate max-w-[180px] inline-block"
            >
              {proj?.name || '—'}
            </button>
          </td>
        )}
        <td className="px-4 py-2.5 align-middle">
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${categoryColor[c.category]}`}>
            {costCategoryLabel[c.category]}
          </span>
        </td>
        <td className="px-4 py-2.5 align-middle">
          <span className="text-[12px] text-muted-foreground">{c.vendor || '—'}</span>
        </td>
        <td className="px-4 py-2.5 align-middle" onClick={(e) => e.stopPropagation()}>
          <CostStatusSelect costId={c.id} currentStatus={c.status} />
        </td>
        <td className="px-4 py-2.5 align-middle text-right">
          <span className="font-mono-data text-[12.5px] font-semibold text-foreground">{formatCurrency(c.amount)}</span>
        </td>
        <td className="px-4 py-2.5 align-middle text-right">
          <span className="font-mono-data text-[11px] text-muted-foreground">{format(new Date(c.date), 'dd/MM/yy')}</span>
        </td>
        <td className="px-2 py-2.5 align-middle text-right">
          <button
            onClick={(e) => { e.stopPropagation(); onEditCost(c); }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-accent"
          >
            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </td>
      </tr>
    );
  };

  return (
    <div className="panel overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-muted/20">
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
          {sortedCosts.length} {sortedCosts.length === 1 ? 'item' : 'itens'}
          {groupByProject && groupedRows && ` · ${groupedRows.length} ${groupedRows.length === 1 ? 'projeto' : 'projetos'}`}
        </span>
        <Button variant="ghost" size="sm" className="h-7 text-[11px] gap-1.5" onClick={onToggleGroup}>
          {groupByProject ? <List className="h-3 w-3" /> : <Layers className="h-3 w-3" />}
          {groupByProject ? 'Lista plana' : 'Agrupar por projeto'}
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/10">
              <th className="px-4 py-2 text-left"><SortHeader label="Descrição" field="description" /></th>
              {!groupByProject && <th className="px-4 py-2 text-left"><SortHeader label="Projeto" field="project" /></th>}
              <th className="px-4 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Categoria</th>
              <th className="px-4 py-2 text-left"><SortHeader label="Fornecedor" field="vendor" /></th>
              <th className="px-4 py-2 text-left"><SortHeader label="Status" field="status" /></th>
              <th className="px-4 py-2 text-right"><SortHeader label="Valor" field="amount" align="right" /></th>
              <th className="px-4 py-2 text-right"><SortHeader label="Data" field="date" align="right" /></th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {groupByProject && groupedRows
              ? groupedRows.map(({ project, projectId, items, total }) => {
                  const collapsed = collapsedProjects.has(projectId);
                  return (
                    <React.Fragment key={projectId}>
                      <tr className="bg-muted/30 border-b border-border">
                        <td colSpan={7} className="px-3 py-2">
                          <button
                            onClick={() => toggleProject(projectId)}
                            className="flex items-center gap-2 w-full text-left"
                          >
                            {collapsed ? <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                            <span className="text-[12px] font-semibold text-foreground truncate flex-1">{project?.name || 'Projeto desconhecido'}</span>
                            <span className="text-[10.5px] text-muted-foreground">{items.length} {items.length === 1 ? 'item' : 'itens'}</span>
                            <span className="font-mono-data text-[12px] font-semibold text-foreground tabular-nums ml-3">{formatCurrency(total)}</span>
                          </button>
                        </td>
                        <td className="bg-muted/30" />
                      </tr>
                      {!collapsed && items.map(renderRow)}
                    </React.Fragment>
                  );
                })
              : sortedCosts.map(renderRow)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
