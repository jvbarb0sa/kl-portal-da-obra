import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUpdateCost, useDeleteCost } from '@/hooks/useSupabaseMutations';
import type { Cost, CostCategory, CostStatus } from '@/types';

interface EditCostDialogProps {
  cost: Cost | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditCostDialog({ cost, open, onOpenChange }: EditCostDialogProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CostCategory>('material');
  const [vendor, setVendor] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<CostStatus>('pending');

  const updateCost = useUpdateCost();
  const deleteCost = useDeleteCost();

  useEffect(() => {
    if (cost) {
      setDescription(cost.description);
      setAmount(String(Math.round(cost.amount * 100)));
      setCategory(cost.category);
      setVendor(cost.vendor || '');
      setDate(cost.date);
      setStatus(cost.status);
    }
  }, [cost]);

  function handleSave() {
    if (!cost || !description || !amount || !date) return;
    updateCost.mutate({
      id: cost.id,
      description,
      amount: Number(amount) / 100,
      category,
      date,
      status,
      vendor: vendor || undefined,
    });
    onOpenChange(false);
  }

  function handleDelete() {
    if (!cost) return;
    deleteCost.mutate(cost.id);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Custo</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Blocos cerâmicos — lote 4" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Valor (R$)</Label>
              <Input
                type="text"
                inputMode="numeric"
                value={amount ? formatCurrency(Number(amount) / 100) : ''}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '');
                  setAmount(raw);
                }}
                placeholder="R$ 0,00"
              />
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as CostCategory)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="material">Material</SelectItem>
                  <SelectItem value="labor">Mão de obra</SelectItem>
                  <SelectItem value="equipment">Equipamento</SelectItem>
                  <SelectItem value="subcontract">Subcontrato</SelectItem>
                  <SelectItem value="other">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Fornecedor (opcional)</Label>
            <Input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Ex: Cerâmica São Paulo" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as CostStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="approved">Aprovado</SelectItem>
                  <SelectItem value="paid">Pago</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter className="flex !justify-between">
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            Excluir
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={!description || !amount || !date}>Salvar</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
