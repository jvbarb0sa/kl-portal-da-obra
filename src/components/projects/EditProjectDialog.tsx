import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils';
import { useUpdateProject } from '@/hooks/useSupabaseMutations';
import { useToast } from '@/hooks/use-toast';
import type { Project, Client } from '@/types';

interface Props {
  project: Project | null;
  clients: Client[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditProjectDialog({ project, clients, open, onOpenChange }: Props) {
  const { toast } = useToast();
  const updateMutation = useUpdateProject();

  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState<string>('active');

  useEffect(() => {
    if (project) {
      setName(project.name);
      setClientId(project.clientId);
      setDescription(project.description || '');
      setAddress(project.address || '');
      setStartDate(project.startDate);
      setDeadline(project.deadline);
      setBudget(String(project.budget));
      setStatus(project.status);
    }
  }, [project]);

  const handleSubmit = () => {
    if (!project || !name || !clientId || !deadline) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Nome, cliente e prazo são obrigatórios.', variant: 'destructive' });
      return;
    }
    updateMutation.mutate({
      id: project.id, name, clientId, description, address,
      startDate: startDate || project.startDate,
      deadline, budget: Number(budget) || 0,
      status: status as Project['status'],
    });
    toast({ title: 'Projeto atualizado', description: `"${name}" foi atualizado com sucesso.` });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Editar Projeto</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Nome do projeto *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Ed. Solar das Artes" />
          </div>
          <div className="space-y-2">
            <Label>Cliente *</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger><SelectValue placeholder="Selecione o cliente" /></SelectTrigger>
              <SelectContent>
                {clients.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}, {c.company}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Descrição breve do projeto" rows={2} />
          </div>
          <div className="space-y-2">
            <Label>Endereço</Label>
            <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="Rua, número, bairro, cidade" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data de início</Label>
              <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Prazo *</Label>
              <Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Orçamento</Label>
              <Input
                type="text" inputMode="numeric"
                value={budget ? formatCurrency(Number(budget)) : ''}
                onChange={e => setBudget(e.target.value.replace(/\D/g, ''))}
                placeholder="R$ 0,00"
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Em andamento</SelectItem>
                  <SelectItem value="cooling">Aguardando</SelectItem>
                  <SelectItem value="risk">Atenção necessária</SelectItem>
                  <SelectItem value="paused">Pausado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
