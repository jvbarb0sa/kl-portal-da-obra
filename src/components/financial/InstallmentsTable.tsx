import { useState, useRef } from 'react';
import { format, parseISO, isPast } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, CreditCard, AlertTriangle, CheckCircle2, Clock, Ban, Upload, FileText, X, Pencil } from 'lucide-react';
import type { Installment, Payment } from '@/hooks/useProjectFinancial';

interface Props {
  installments: Installment[];
  payments: Payment[];
  projectId: string;
  onAddInstallment: (data: any) => void;
  onDeleteInstallment: (data: { id: string; projectId: string }) => void;
  onAddPayment: (data: any) => void;
  onUpdateInstallment: (data: { id: string; projectId: string; [key: string]: any }) => void;
  isAdding: boolean;
  isUpdating?: boolean;
}

const statusConfig: Record<string, { label: string; icon: React.ReactNode; className: string }> = {
  paid: { label: 'Pago', icon: <CheckCircle2 className="h-3.5 w-3.5" />, className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50' },
  partial: { label: 'Parcial', icon: <Clock className="h-3.5 w-3.5" />, className: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800/50' },
  pending: { label: 'Pendente', icon: <Clock className="h-3.5 w-3.5" />, className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/50' },
  overdue: { label: 'Vencido', icon: <AlertTriangle className="h-3.5 w-3.5" />, className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800/50' },
};

export function InstallmentsTable({ installments, payments, projectId, onAddInstallment, onDeleteInstallment, onAddPayment, onUpdateInstallment, isAdding, isUpdating }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [payOpen, setPayOpen] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState<Installment | null>(null);
  const [form, setForm] = useState({ description: '', amount: '', due_date: '', blocks_production: false, blocks_delivery: false, notes: '' });
  const [editForm, setEditForm] = useState({ description: '', amount: '', due_date: '', blocks_production: false, blocks_delivery: false, notes: '' });
  const [payForm, setPayForm] = useState({ amount: '', date: format(new Date(), 'yyyy-MM-dd'), notes: '' });
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const openEdit = (inst: Installment) => {
    setEditForm({
      description: inst.description,
      amount: String(inst.amount),
      due_date: inst.due_date,
      blocks_production: inst.blocks_production,
      blocks_delivery: inst.blocks_delivery,
      notes: inst.notes || '',
    });
    setEditOpen(inst);
  };

  const handleUpdate = () => {
    if (!editOpen || !editForm.description || !editForm.amount || !editForm.due_date) return;
    onUpdateInstallment({
      id: editOpen.id,
      projectId,
      description: editForm.description,
      amount: parseFloat(editForm.amount),
      due_date: editForm.due_date,
      blocks_production: editForm.blocks_production,
      blocks_delivery: editForm.blocks_delivery,
      notes: editForm.notes || null,
    });
    setEditOpen(null);
  };

  const getInstallmentPaid = (installmentId: string) =>
    payments.filter(p => p.installment_id === installmentId).reduce((s, p) => s + Number(p.amount), 0);

  const getEffectiveStatus = (inst: Installment) => {
    const paid = getInstallmentPaid(inst.id);
    if (paid >= Number(inst.amount)) return 'paid';
    if (paid > 0) return 'partial';
    if (isPast(parseISO(inst.due_date)) && inst.status !== 'paid') return 'overdue';
    return inst.status;
  };

  const handleSubmit = () => {
    if (!form.description || !form.amount || !form.due_date) return;
    onAddInstallment({
      project_id: projectId,
      description: form.description,
      amount: parseFloat(form.amount),
      due_date: form.due_date,
      status: 'pending',
      order: installments.length,
      blocks_production: form.blocks_production,
      blocks_delivery: form.blocks_delivery,
      notes: form.notes || null,
    });
    setForm({ description: '', amount: '', due_date: '', blocks_production: false, blocks_delivery: false, notes: '' });
    setAddOpen(false);
  };

  const handlePay = async () => {
    if (!payOpen || !payForm.amount) return;

    let proofUrl: string | null = null;

    if (proofFile) {
      setUploading(true);
      try {
        const ext = proofFile.name.split('.').pop() || 'pdf';
        const path = `${projectId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('payment-proofs')
          .upload(path, proofFile, { contentType: proofFile.type });
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('payment-proofs')
          .getPublicUrl(path);
        proofUrl = publicUrl;
      } catch (err) {
        console.error('Upload error:', err);
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    onAddPayment({
      installment_id: payOpen,
      project_id: projectId,
      amount: parseFloat(payForm.amount),
      date: payForm.date,
      notes: payForm.notes || null,
      proof_url: proofUrl,
      registered_by: null,
    });
    setPayForm({ amount: '', date: format(new Date(), 'yyyy-MM-dd'), notes: '' });
    setProofFile(null);
    setPayOpen(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        alert('Arquivo deve ter no máximo 15MB');
        return;
      }
      setProofFile(file);
    }
  };

  return (
    <div className="panel">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div>
          <h3 className="text-[14px] font-semibold text-foreground">Parcelas</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">Condições de pagamento do contrato</p>
        </div>
        <Button size="sm" className="h-8 text-[12px] gap-1.5" onClick={() => setAddOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Nova Parcela
        </Button>
      </div>

      {installments.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <CreditCard className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-[13px] text-muted-foreground/60">Nenhuma parcela cadastrada</p>
          <p className="text-[11px] text-muted-foreground/40 mt-1">Adicione as condições financeiras do contrato</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground/70">#</th>
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground/70">Descrição</th>
                <th className="text-right px-4 py-2.5 font-semibold text-muted-foreground/70">Valor</th>
                <th className="text-right px-4 py-2.5 font-semibold text-muted-foreground/70">Pago</th>
                <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground/70">Vencimento</th>
                <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground/70">Status</th>
                <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground/70">Regras</th>
                <th className="text-right px-4 py-2.5 font-semibold text-muted-foreground/70">Ações</th>
              </tr>
            </thead>
            <tbody>
              {installments.map((inst, idx) => {
                const paid = getInstallmentPaid(inst.id);
                const effectiveStatus = getEffectiveStatus(inst);
                const cfg = statusConfig[effectiveStatus];
                return (
                  <tr key={inst.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-muted-foreground">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{inst.description}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{formatCurrency(Number(inst.amount))}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">{formatCurrency(paid)}</td>
                    <td className="px-4 py-3 text-center tabular-nums">{format(parseISO(inst.due_date), "dd/MM/yyyy")}</td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="outline" className={`text-[10px] gap-1 ${cfg.className}`}>
                        {cfg.icon} {cfg.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {inst.blocks_production && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium" title="Bloqueia produção">
                            <Ban className="h-3 w-3 inline mr-0.5" />Prod
                          </span>
                        )}
                        {inst.blocks_delivery && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium" title="Bloqueia entrega">
                            <Ban className="h-3 w-3 inline mr-0.5" />Entrega
                          </span>
                        )}
                        {!inst.blocks_production && !inst.blocks_delivery && <span className="text-muted-foreground/40">—</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-primary"
                          onClick={() => openEdit(inst)}
                          title="Editar parcela"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-[11px] gap-1 text-emerald-600 hover:text-emerald-700"
                          onClick={() => { setPayOpen(inst.id); setPayForm({ ...payForm, amount: String(Number(inst.amount) - paid) }); }}
                          disabled={effectiveStatus === 'paid'}
                        >
                          <CreditCard className="h-3 w-3" /> Pagar
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => onDeleteInstallment({ id: inst.id, projectId })}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Installment Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[15px]">Nova Parcela</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-[12px]">Descrição</Label>
              <Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Ex: Entrada, 2ª parcela..." className="h-9 text-[13px]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[12px]">Valor (R$)</Label>
                <Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0,00" className="h-9 text-[13px]" />
              </div>
              <div>
                <Label className="text-[12px]">Vencimento</Label>
                <Input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} className="h-9 text-[13px]" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox id="bp" checked={form.blocks_production} onCheckedChange={v => setForm({ ...form, blocks_production: !!v })} />
                <Label htmlFor="bp" className="text-[12px] font-normal">Bloqueia produção se não pago</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="bd" checked={form.blocks_delivery} onCheckedChange={v => setForm({ ...form, blocks_delivery: !!v })} />
                <Label htmlFor="bd" className="text-[12px] font-normal">Bloqueia entrega se não pago</Label>
              </div>
            </div>
            <div>
              <Label className="text-[12px]">Observações</Label>
              <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notas opcionais..." className="text-[13px] min-h-[60px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancelar</Button>
            <Button size="sm" onClick={handleSubmit} disabled={isAdding || !form.description || !form.amount || !form.due_date}>
              {isAdding ? 'Salvando...' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Register Payment Dialog */}
      <Dialog open={!!payOpen} onOpenChange={() => { setPayOpen(null); setProofFile(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-[15px]">Registrar Pagamento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-[12px]">Valor recebido (R$)</Label>
              <Input type="number" value={payForm.amount} onChange={e => setPayForm({ ...payForm, amount: e.target.value })} className="h-9 text-[13px]" />
            </div>
            <div>
              <Label className="text-[12px]">Data do pagamento</Label>
              <Input type="date" value={payForm.date} onChange={e => setPayForm({ ...payForm, date: e.target.value })} className="h-9 text-[13px]" />
            </div>
            <div>
              <Label className="text-[12px]">Observações</Label>
              <Textarea value={payForm.notes} onChange={e => setPayForm({ ...payForm, notes: e.target.value })} placeholder="Ex: PIX, transferência..." className="text-[13px] min-h-[60px]" />
            </div>

            {/* Proof upload */}
            <div>
              <Label className="text-[12px]">Comprovante (opcional)</Label>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                className="hidden"
                onChange={handleFileSelect}
              />
              {proofFile ? (
                <div className="mt-1.5 flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-muted/30">
                  <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-[12px] text-foreground truncate flex-1">{proofFile.name}</span>
                  <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">
                    {(proofFile.size / 1024).toFixed(0)} KB
                  </span>
                  <button
                    onClick={() => setProofFile(null)}
                    className="h-5 w-5 rounded-full flex items-center justify-center hover:bg-muted transition-colors shrink-0"
                  >
                    <X className="h-3 w-3 text-muted-foreground" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="mt-1.5 w-full flex items-center justify-center gap-2 px-3 py-3 rounded-lg border-2 border-dashed border-border hover:border-primary/40 transition-colors cursor-pointer"
                >
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <span className="text-[12px] text-muted-foreground">Boleto, PIX ou recibo (PDF, imagem)</span>
                </button>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setPayOpen(null); setProofFile(null); }}>Cancelar</Button>
            <Button size="sm" onClick={handlePay} disabled={!payForm.amount || uploading}>
              {uploading ? 'Enviando...' : 'Registrar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Installment Dialog */}
      <Dialog open={!!editOpen} onOpenChange={() => setEditOpen(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[15px]">Editar Parcela</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-[12px]">Descrição</Label>
              <Input value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} className="h-9 text-[13px]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[12px]">Valor (R$)</Label>
                <Input type="number" value={editForm.amount} onChange={e => setEditForm({ ...editForm, amount: e.target.value })} className="h-9 text-[13px]" />
              </div>
              <div>
                <Label className="text-[12px]">Vencimento</Label>
                <Input type="date" value={editForm.due_date} onChange={e => setEditForm({ ...editForm, due_date: e.target.value })} className="h-9 text-[13px]" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox id="edit-bp" checked={editForm.blocks_production} onCheckedChange={v => setEditForm({ ...editForm, blocks_production: !!v })} />
                <Label htmlFor="edit-bp" className="text-[12px] font-normal">Bloqueia produção se não pago</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="edit-bd" checked={editForm.blocks_delivery} onCheckedChange={v => setEditForm({ ...editForm, blocks_delivery: !!v })} />
                <Label htmlFor="edit-bd" className="text-[12px] font-normal">Bloqueia entrega se não pago</Label>
              </div>
            </div>
            <div>
              <Label className="text-[12px]">Observações</Label>
              <Textarea value={editForm.notes} onChange={e => setEditForm({ ...editForm, notes: e.target.value })} className="text-[13px] min-h-[60px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(null)}>Cancelar</Button>
            <Button size="sm" onClick={handleUpdate} disabled={isUpdating || !editForm.description || !editForm.amount || !editForm.due_date}>
              {isUpdating ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
