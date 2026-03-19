import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAddProject } from '@/hooks/useSupabaseMutations';
import { useToast } from '@/hooks/use-toast';

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  onCreated?: (projectId: string) => void;
}

export function CreateProjectDialog({ open, onOpenChange, clientId, onCreated }: CreateProjectDialogProps) {
  const { toast } = useToast();
  const addProjectMutation = useAddProject();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [deadline, setDeadline] = useState('');

  const reset = () => { setName(''); setDescription(''); setAddress(''); setDeadline(''); };

  const handleSubmit = () => {
    if (!name.trim() || !deadline) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Nome e prazo são obrigatórios.', variant: 'destructive' });
      return;
    }
    addProjectMutation.mutate({
      name: name.trim(),
      clientId,
      description: description.trim(),
      address: address.trim(),
      startDate: new Date().toISOString().slice(0, 10),
      deadline,
      budget: 0,
      status: 'active',
    }, {
      onSuccess: () => {
        toast({ title: 'Obra criada', description: `"${name}" foi adicionada com sucesso.` });
        reset();
        onOpenChange(false);
        onCreated?.('');
      },
    });
  };

  const handleOpenChange = (v: boolean) => {
    if (!v) reset();
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova Obra</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Nome da obra *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Ed. Aurora Tower" />
          </div>
          <div className="space-y-2">
            <Label>Endereço</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Rua, número — bairro, cidade" />
          </div>
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição breve da obra" rows={2} />
          </div>
          <div className="space-y-2">
            <Label>Prazo *</Label>
            <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={addProjectMutation.isPending}>
            {addProjectMutation.isPending ? 'Criando...' : 'Criar Obra'}
          </Button>
        </DialogFooter>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
