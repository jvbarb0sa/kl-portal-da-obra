import jsPDF from 'jspdf';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import type { Cost, Project } from '@/types';

const CATEGORY_LABELS: Record<string, string> = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  subcontract: 'Subempreitada',
  other: 'Outros',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  paid: 'Pago',
};

export function exportCostsPdf(costs: Cost[], projects: Project[]) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentW = pageW - margin * 2;
  let y = margin;

  // Colors
  const primary = [30, 30, 30] as const;
  const muted = [120, 120, 120] as const;
  const accent = [59, 130, 246] as const; // blue

  // ── Header ──
  doc.setFillColor(245, 245, 245);
  doc.rect(0, 0, pageW, 38, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...primary);
  doc.text('Relatório de Custos', margin, 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...muted);
  doc.text(`Gerado em ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, margin, 26);
  doc.text(`${costs.length} custos · ${projects.filter(p => costs.some(c => c.projectId === p.id)).length} projetos`, margin, 32);
  y = 46;

  // ── Global KPIs ──
  const totalGeral = costs.reduce((s, c) => s + c.amount, 0);
  const pending = costs.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
  const approved = costs.filter(c => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
  const paid = costs.filter(c => c.status === 'paid').reduce((s, c) => s + c.amount, 0);

  const kpis = [
    { label: 'Total Geral', value: totalGeral },
    { label: 'Pendente', value: pending },
    { label: 'Aprovado', value: approved },
    { label: 'Pago', value: paid },
  ];

  const kpiW = contentW / 4;
  kpis.forEach((kpi, i) => {
    const x = margin + i * kpiW;
    doc.setFillColor(250, 250, 250);
    doc.roundedRect(x, y, kpiW - 3, 18, 2, 2, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...muted);
    doc.text(kpi.label.toUpperCase(), x + 4, y + 6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...primary);
    doc.text(formatCurrency(kpi.value), x + 4, y + 14);
  });
  y += 26;

  // ── Category breakdown ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...primary);
  doc.text('Distribuição por Categoria', margin, y);
  y += 6;

  const byCategory: Record<string, number> = {};
  for (const c of costs) byCategory[c.category] = (byCategory[c.category] || 0) + c.amount;
  const catSorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a);
  for (const [cat, amount] of catSorted) {
    const pct = totalGeral > 0 ? Math.round((amount / totalGeral) * 100) : 0;
    const barW = (pct / 100) * (contentW - 60);
    doc.setFillColor(...accent, 0.2);
    doc.roundedRect(margin, y, barW, 5, 1, 1, 'F');
    doc.setFillColor(...accent);
    doc.roundedRect(margin, y, barW, 5, 1, 1, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(`${CATEGORY_LABELS[cat] || cat} - ${pct}% - ${formatCurrency(amount)}`, margin + barW + 3, y + 4);
    y += 8;
  }
  y += 6;

  // ── Per-project tables ──
  const projectsWithCosts = projects
    .map(p => ({ project: p, costs: costs.filter(c => c.projectId === p.id) }))
    .filter(p => p.costs.length > 0)
    .sort((a, b) => b.costs.reduce((s, c) => s + c.amount, 0) - a.costs.reduce((s, c) => s + c.amount, 0));

  for (const { project, costs: pCosts } of projectsWithCosts) {
    const projTotal = pCosts.reduce((s, c) => s + c.amount, 0);
    const budgetPct = project.budget > 0 ? Math.round((projTotal / project.budget) * 100) : 0;

    // Check page break
    if (y > 250) {
      doc.addPage();
      y = margin;
    }

    // Project header
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(margin, y, contentW, 10, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...primary);
    doc.text(project.name, margin + 4, y + 7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(`${formatCurrency(projTotal)} / ${formatCurrency(project.budget)} (${budgetPct}%)`, pageW - margin - 4, y + 7, { align: 'right' });
    y += 14;

    // Table header
    const colX = [margin, margin + 70, margin + 105, margin + 130, margin + 150];
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...muted);
    doc.text('DESCRIÇÃO', colX[0], y);
    doc.text('CATEGORIA', colX[1], y);
    doc.text('STATUS', colX[2], y);
    doc.text('VALOR', colX[3], y);
    doc.text('DATA', colX[4], y);
    y += 2;
    doc.setDrawColor(230, 230, 230);
    doc.line(margin, y, pageW - margin, y);
    y += 4;

    // Table rows
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    for (const cost of pCosts.slice(0, 20)) {
      if (y > 275) {
        doc.addPage();
        y = margin;
      }
      doc.setTextColor(...primary);
      doc.text(cost.description.slice(0, 40), colX[0], y);
      doc.setTextColor(...muted);
      doc.text(CATEGORY_LABELS[cost.category] || cost.category, colX[1], y);
      doc.text(STATUS_LABELS[cost.status] || cost.status, colX[2], y);
      doc.setTextColor(...primary);
      doc.text(formatCurrency(cost.amount), colX[3], y);
      doc.setTextColor(...muted);
      doc.text(format(new Date(cost.date), 'dd/MM/yy'), colX[4], y);
      y += 5;
    }
    if (pCosts.length > 20) {
      doc.setTextColor(...muted);
      doc.setFontSize(7);
      doc.text(`+${pCosts.length - 20} itens adicionais`, margin, y);
      y += 5;
    }
    y += 6;
  }

  // ── Footer ──
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...muted);
    doc.text(`Página ${i}/${pageCount}`, pageW - margin, doc.internal.pageSize.getHeight() - 8, { align: 'right' });
    doc.text('KL · Portal da Obra', margin, doc.internal.pageSize.getHeight() - 8);
  }

  doc.save(`custos-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}
