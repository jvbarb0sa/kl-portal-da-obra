import jsPDF from 'jspdf';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ProjectDiag {
  nome: string;
  idp: number;
  idpStatus: 'adiantado' | 'no_prazo' | 'atrasado';
  idc: number;
  idcStatus: 'eficiente' | 'no_limite' | 'ineficiente';
  risco: 'baixo' | 'medio' | 'alto';
  analise: string;
  progressoFisico: string;
  orcamentoConsumido: string;
}

interface AlertaCritico {
  titulo: string;
  descricao: string;
  projeto: string;
}

interface Recomendacao {
  acao: string;
  prazo: string;
  prioridade: 'alta' | 'media' | 'baixa';
}

interface Diagnostico {
  resumoExecutivo: string;
  projetos: ProjectDiag[];
  alertasCriticos: AlertaCritico[];
  recomendacoes: Recomendacao[];
  tendencias: string;
}

// Colors
const PRIMARY = [30, 64, 175] as const;   // blue-700
const DANGER = [220, 38, 38] as const;    // red-600
const WARNING = [217, 119, 6] as const;   // amber-600
const SUCCESS = [22, 163, 74] as const;   // green-600
const GRAY = [107, 114, 128] as const;    // gray-500
const DARK = [17, 24, 39] as const;       // gray-900
const LIGHT_BG = [249, 250, 251] as const; // gray-50

function setColor(pdf: jsPDF, c: readonly [number, number, number]) {
  pdf.setTextColor(c[0], c[1], c[2]);
}

function setFillColor(pdf: jsPDF, c: readonly [number, number, number], alpha = 1) {
  pdf.setFillColor(c[0], c[1], c[2]);
}

function riskColor(risco: string): readonly [number, number, number] {
  if (risco === 'alto') return DANGER;
  if (risco === 'medio') return WARNING;
  return SUCCESS;
}

function prioColor(p: string): readonly [number, number, number] {
  if (p === 'alta') return DANGER;
  if (p === 'media') return WARNING;
  return SUCCESS;
}

function checkPage(pdf: jsPDF, y: number, needed: number): number {
  const pageH = pdf.internal.pageSize.getHeight();
  if (y + needed > pageH - 25) {
    pdf.addPage();
    return 30;
  }
  return y;
}

function drawProgressBar(pdf: jsPDF, x: number, y: number, w: number, h: number, pct: number, color: readonly [number, number, number]) {
  pdf.setFillColor(230, 230, 230);
  pdf.roundedRect(x, y, w, h, h / 2, h / 2, 'F');
  if (pct > 0) {
    setFillColor(pdf, color);
    pdf.roundedRect(x, y, Math.max(h, w * (pct / 100)), h, h / 2, h / 2, 'F');
  }
}

export function exportAIDiagnosticPDF(diagnostico: Diagnostico, generatedAt: Date | null) {
  try {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pw = pdf.internal.pageSize.getWidth();
    const margin = 18;
    const contentW = pw - margin * 2;
    let y = 20;

    // ── HEADER ──
    setFillColor(pdf, PRIMARY);
    pdf.roundedRect(margin, y, contentW, 28, 3, 3, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.setTextColor(255, 255, 255);
    pdf.text('Diagnostico com Inteligencia Artificial', margin + 8, y + 12);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text('Powered by KLia', margin + 8, y + 20);

    // Date on right
    if (generatedAt) {
      const dateStr = format(generatedAt, "dd/MM/yyyy 'as' HH:mm", { locale: ptBR });
      pdf.setFontSize(8);
      const tw = pdf.getTextWidth(dateStr);
      pdf.text(dateStr, pw - margin - 8 - tw + tw, y + 20);
    }

    y += 36;

    // ── RESUMO EXECUTIVO ──
    setFillColor(pdf, LIGHT_BG);
    const resumoLines = pdf.splitTextToSize(diagnostico.resumoExecutivo, contentW - 16);
    const resumoH = Math.max(24, resumoLines.length * 5 + 18);
    pdf.roundedRect(margin, y, contentW, resumoH, 2, 2, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    setColor(pdf, DARK);
    pdf.text('RESUMO EXECUTIVO', margin + 8, y + 8);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    setColor(pdf, GRAY);
    pdf.text(resumoLines, margin + 8, y + 15);

    y += resumoH + 8;

    // ── DIAGNOSTICO POR PROJETO ──
    y = checkPage(pdf, y, 20);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    setColor(pdf, DARK);
    pdf.text('DIAGNOSTICO POR PROJETO', margin, y);
    y += 7;

    for (const proj of diagnostico.projetos) {
      y = checkPage(pdf, y, 52);
      const rc = riskColor(proj.risco);

      // Card background
      setFillColor(pdf, LIGHT_BG);
      pdf.roundedRect(margin, y, contentW, 48, 2, 2, 'F');

      // Left accent bar
      setFillColor(pdf, rc);
      pdf.rect(margin, y, 2, 48, 'F');

      // Project name
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      setColor(pdf, DARK);
      pdf.text(proj.nome, margin + 8, y + 8);

      // Risk badge
      const riskLabel = proj.risco === 'baixo' ? 'Baixo' : proj.risco === 'medio' ? 'Medio' : 'Alto';
      pdf.setFontSize(7);
      setColor(pdf, rc);
      const badgeX = pw - margin - 8 - pdf.getTextWidth(`Risco ${riskLabel}`);
      pdf.text(`Risco ${riskLabel}`, badgeX, y + 8);

      // IDP & IDC
      const idpColor = proj.idp >= 1 ? SUCCESS : proj.idp >= 0.85 ? WARNING : DANGER;
      const idcColor = proj.idc >= 1 ? SUCCESS : proj.idc >= 0.85 ? WARNING : DANGER;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      setColor(pdf, GRAY);
      pdf.text('IDP', margin + 8, y + 17);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      setColor(pdf, idpColor);
      pdf.text(proj.idp.toFixed(2), margin + 8, y + 24);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      setColor(pdf, GRAY);
      pdf.text('IDC', margin + 45, y + 17);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      setColor(pdf, idcColor);
      pdf.text(proj.idc.toFixed(2), margin + 45, y + 24);

      // Progress bars
      const barY = y + 29;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      setColor(pdf, GRAY);
      pdf.text(`Fisico: ${proj.progressoFisico}`, margin + 8, barY);
      const progFisico = parseInt(proj.progressoFisico) || 0;
      drawProgressBar(pdf, margin + 8, barY + 2, contentW / 2 - 16, 3, progFisico, [...PRIMARY] as [number, number, number]);

      pdf.text(`Orcamento: ${proj.orcamentoConsumido}`, margin + contentW / 2 + 4, barY);
      const progOrc = parseInt(proj.orcamentoConsumido) || 0;
      drawProgressBar(pdf, margin + contentW / 2 + 4, barY + 2, contentW / 2 - 16, 3, progOrc, progOrc > progFisico + 10 ? [...DANGER] as [number, number, number] : [...WARNING] as [number, number, number]);

      // Analysis text
      const analLines = pdf.splitTextToSize(proj.analise, contentW - 16);
      pdf.setFontSize(7);
      setColor(pdf, GRAY);
      pdf.text(analLines.slice(0, 2), margin + 8, y + 41);

      y += 52;
    }

    y += 4;

    // ── ALERTAS CRITICOS ──
    if (diagnostico.alertasCriticos.length > 0) {
      y = checkPage(pdf, y, 20);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      setColor(pdf, DARK);
      pdf.text(`ALERTAS CRITICOS (${diagnostico.alertasCriticos.length})`, margin, y);
      y += 7;

      for (const alerta of diagnostico.alertasCriticos) {
        const descLines = pdf.splitTextToSize(alerta.descricao, contentW - 24);
        const cardH = 12 + descLines.length * 4;
        y = checkPage(pdf, y, cardH + 4);

        // Red dot
        setFillColor(pdf, DANGER);
        pdf.circle(margin + 3, y + 4, 1.5, 'F');

        // Title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        setColor(pdf, DARK);
        pdf.text(alerta.titulo, margin + 10, y + 5);

        // Project tag
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        setColor(pdf, GRAY);
        const tagX = margin + 10 + pdf.getTextWidth(alerta.titulo) + 4;
        pdf.text(`[${alerta.projeto}]`, tagX, y + 5);

        // Description
        pdf.setFontSize(8);
        setColor(pdf, GRAY);
        pdf.text(descLines, margin + 10, y + 11);

        y += cardH + 4;
      }
      y += 4;
    }

    // ── RECOMENDACOES ──
    if (diagnostico.recomendacoes.length > 0) {
      y = checkPage(pdf, y, 20);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      setColor(pdf, DARK);
      pdf.text('RECOMENDACOES PRIORITARIAS', margin, y);
      y += 7;

      diagnostico.recomendacoes.forEach((rec, i) => {
        const acaoLines = pdf.splitTextToSize(rec.acao, contentW - 30);
        const cardH = 8 + acaoLines.length * 4;
        y = checkPage(pdf, y, cardH + 6);

        const pc = prioColor(rec.prioridade);

        // Left accent
        setFillColor(pdf, LIGHT_BG);
        pdf.roundedRect(margin, y, contentW, cardH + 4, 2, 2, 'F');
        setFillColor(pdf, pc);
        pdf.rect(margin, y, 2, cardH + 4, 'F');

        // Number
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setTextColor(220, 220, 220);
        pdf.text(String(i + 1).padStart(2, '0'), margin + 5, y + 8);

        // Action text
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        setColor(pdf, DARK);
        pdf.text(acaoLines, margin + 18, y + 6);

        // Priority & deadline
        const prioLabel = rec.prioridade === 'alta' ? 'Alta' : rec.prioridade === 'media' ? 'Media' : 'Baixa';
        pdf.setFontSize(7);
        setColor(pdf, pc);
        pdf.text(prioLabel, margin + 18, y + cardH);
        setColor(pdf, GRAY);
        pdf.text(`Prazo: ${rec.prazo}`, margin + 35, y + cardH);

        y += cardH + 8;
      });
      y += 2;
    }

    // ── TENDENCIAS ──
    if (diagnostico.tendencias) {
      y = checkPage(pdf, y, 20);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      setColor(pdf, DARK);
      pdf.text('TENDENCIAS DO PORTFOLIO', margin, y);
      y += 7;

      const sentences = diagnostico.tendencias.split(/\.\s+/).filter(Boolean);
      for (const s of sentences) {
        const text = s.endsWith('.') ? s : s + '.';
        const lines = pdf.splitTextToSize(text, contentW - 14);
        y = checkPage(pdf, y, lines.length * 4 + 4);

        setFillColor(pdf, PRIMARY);
        pdf.circle(margin + 3, y + 2, 1, 'F');

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        setColor(pdf, GRAY);
        pdf.text(lines, margin + 8, y + 3);
        y += lines.length * 4 + 3;
      }
    }

    // ── FOOTER ──
    const totalPages = pdf.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      pdf.setPage(p);
      const pageH = pdf.internal.pageSize.getHeight();
      pdf.setFontSize(7);
      setColor(pdf, [180, 180, 180]);
      pdf.text(`Pagina ${p} de ${totalPages}`, margin, pageH - 8);
      pdf.text('Gerado automaticamente por KLia - Diagnostico IA', pw - margin - pdf.getTextWidth('Gerado automaticamente por KLia - Diagnostico IA'), pageH - 8);
    }

    pdf.save('diagnostico-ia-klia.pdf');
    toast.success('PDF do diagnostico exportado com sucesso');
  } catch {
    toast.error('Erro ao exportar PDF');
  }
}
