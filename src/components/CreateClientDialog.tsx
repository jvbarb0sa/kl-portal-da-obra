import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addClient } from '@/stores/clientStore';
import { useToast } from '@/hooks/use-toast';

interface CreateClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (clientId: string) => void;
}

export function CreateClientDialog({ open, onOpenChange, onCreated }: CreateClientDialogProps) {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const reset = () => { setName(''); setCompany(''); setCnpj(''); setEmail(''); setPhone(''); };

  const handleSubmit = () => {
    if (!name.trim() || !company.trim() || !email.trim()) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Nome, empresa e email são obrigatórios.', variant: 'destructive' });
      return;
    }
    const client = addClient({ name: name.trim(), company: company.trim(), cnpj: cnpj.trim() || undefined, email: email.trim(), phone: phone.trim() || undefined });
    toast({ title: 'Empresa criada', description: `"${company}" foi adicionada com sucesso.` });
    reset();
    onOpenChange(false);
    onCreated?.(client.id);
  };

  const handleOpenChange = (v: boolean) => {
    if (!v) reset();
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova Empresa</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Nome do contato *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Ricardo Almeida" />
          </div>
           <div className="space-y-2">
            <Label>Empresa *</Label>
            <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Ex: Almeida Incorporações" />
          </div>
          <div className="space-y-2">
            <Label>CNPJ</Label>
            <Input value={cnpj} onChange={(e) => setCnpj(e.target.value)} placeholder="00.000.000/0000-00" />
          </div>
          <div className="space-y-2">
            <Label>Email *</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@empresa.com" />
          </div>
          <div className="space-y-2">
            <Label>Telefone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 99999-9999" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit}>Criar Empresa</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
