import jsPDF from 'jspdf';
import { ChatMessage } from '@/hooks/useChatData';

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const sanitize = (s: string) => Array.from(s)
  .filter((char) => {
    const code = char.charCodeAt(0);
    return code >= 32 && code !== 127;
  })
  .join('')
  .trim();

export function exportChatToPdf(opts: {
  conversationName: string;
  messages: ChatMessage[];
  currentUserName?: string;
}) {
  const { conversationName, messages } = opts;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 40;
  const marginTop = 50;
  const marginBottom = 40;
  const contentW = pageW - marginX * 2;
  let y = marginTop;

  // Title block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Conversa: ${sanitize(conversationName)}`, marginX, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(110);
  doc.text(
    `Exportado em ${formatDateTime(new Date().toISOString())} • ${messages.length} mensagens`,
    marginX,
    y,
  );
  y += 14;
  doc.setDrawColor(220);
  doc.line(marginX, y, pageW - marginX, y);
  y += 14;

  // Sort chronologically
  const sorted = [...messages].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  let lastDay = '';
  for (const m of sorted) {
    const day = new Date(m.createdAt).toLocaleDateString('pt-BR', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
    });
    if (day !== lastDay) {
      lastDay = day;
      if (y > pageH - marginBottom - 40) { doc.addPage(); y = marginTop; }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(90);
      doc.text(day.toUpperCase(), marginX, y);
      y += 12;
      doc.setDrawColor(235);
      doc.line(marginX, y, pageW - marginX, y);
      y += 12;
    }

    // Header line: sender + timestamp
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(20);
    const sender = sanitize(m.senderName || 'Desconhecido');
    doc.text(sender, marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(140);
    const ts = formatDateTime(m.createdAt);
    const tsW = doc.getTextWidth(ts);
    doc.text(ts, pageW - marginX - tsW, y);
    y += 12;

    // Body
    let body = '';
    if (m.type === 'image') body = `[Imagem] ${m.fileName || ''} ${m.fileUrl || ''}`.trim();
    else if (m.type === 'file') body = `[Arquivo] ${m.fileName || ''} ${m.fileUrl || ''}`.trim();
    else if (m.type === 'audio') body = `[Áudio] ${m.fileUrl || ''}`.trim();
    else body = sanitize(m.content || '');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(40);
    const lines = doc.splitTextToSize(body || ' ', contentW);
    for (const line of lines) {
      if (y > pageH - marginBottom) { doc.addPage(); y = marginTop; }
      doc.text(line, marginX, y);
      y += 13;
    }
    y += 8;
  }

  // Footer page numbers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(160);
    const label = `${i} / ${pageCount}`;
    const w = doc.getTextWidth(label);
    doc.text(label, pageW - marginX - w, pageH - 20);
    doc.text('KL Control System', marginX, pageH - 20);
  }

  const safeName = conversationName.replace(/[^\w-]+/g, '_').slice(0, 60);
  const stamp = new Date().toISOString().slice(0, 10);
  doc.save(`chat_${safeName}_${stamp}.pdf`);
}
