import { useEffect, useState } from 'react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useUpdateManagedUser } from '@/hooks/useManagedUsers';
import { useClientsQuery } from '@/hooks/useSupabaseData';
import type { ManagedUser } from '@/types';
import { AlertTriangle, Loader2, Shield, User as UserIcon } from 'lucide-react';

interface Props {
  user: ManagedUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUserId?: string;
}

const portalRoles = [
  { value: 'contato_principal', label: 'Contato Principal' },
  { value: 'acompanhante', label: 'Acompanhante' },
  { value: 'aprovador', label: 'Aprovador' },
  { value: 'observador', label: 'Observador' },
];

export function EditUserDialog({ user, open, onOpenChange, currentUserId }: Props) {
  const updateUser = useUpdateManagedUser();
  const { data: clients = [] } = useClientsQuery();

  const [fullName, setFullName] = useState('');
  const [title, setTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [accountType, setAccountType] = useState<'client' | 'internal'>('client');
  const [clientId, setClientId] = useState<string>('');
  const [portalRole, setPortalRole] = useState<string>('acompanhante');

  useEffect(() => {
    if (user && open) {
      setFullName(user.fullName || '');
      setTitle(user.title || '');
      setPhone(user.phone || '');
      setAvatarUrl(user.avatarUrl || '');
      setAccountType((user.accountType as 'client' | 'internal') || 'client');
      setClientId(user.clientId || '');
      setPortalRole(user.portalRole || 'acompanhante');
    }
  }, [user, open]);

  if (!user) return null;

  const isSelf = currentUserId === user.id;
  const accountTypeChanged = accountType !== user.accountType;
  const isSelfDemotion = isSelf && user.accountType === 'internal' && accountType === 'client';

  async function handleSave() {
    if (!user) return;

    const payload: any = {
      userId: user.id,
      profile: {
        fullName: fullName.trim(),
        title: title.trim(),
        phone: phone.trim(),
        avatarUrl: avatarUrl.trim() || null,
      },
      accountType,
    };

    if (accountType === 'client') {
      if (!clientId) {
        return;
      }
      payload.clientLink = { clientId, portalRole };
    } else {
      payload.clientLink = null;
    }

    await updateUser.mutateAsync(payload);
    onOpenChange(false);
  }

  const canSave = fullName.trim().length > 0 && (accountType === 'internal' || !!clientId) && !isSelfDemotion;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar usuário</DialogTitle>
          <DialogDescription className="font-mono-data text-xs">{user.email}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="profile" className="mt-2">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="profile" className="gap-1.5"><UserIcon className="h-3.5 w-3.5" />Dados</TabsTrigger>
            <TabsTrigger value="access" className="gap-1.5"><Shield className="h-3.5 w-3.5" />Acesso</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-3 mt-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Nome completo *</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="title">Cargo</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Engenheiro" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Telefone</Label>
              <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 90000-0000" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="avatarUrl">URL do avatar</Label>
              <Input id="avatarUrl" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." />
            </div>
          </TabsContent>

          <TabsContent value="access" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Tipo de conta</Label>
              <RadioGroup value={accountType} onValueChange={(v) => setAccountType(v as 'client' | 'internal')} className="grid grid-cols-2 gap-2">
                <label className={`flex items-center gap-2 border rounded-[6px] px-3 py-2 cursor-pointer ${accountType === 'internal' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <RadioGroupItem value="internal" />
                  <span className="text-sm font-medium">Equipe Interna</span>
                </label>
                <label className={`flex items-center gap-2 border rounded-[6px] px-3 py-2 cursor-pointer ${accountType === 'client' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <RadioGroupItem value="client" />
                  <span className="text-sm font-medium">Cliente</span>
                </label>
              </RadioGroup>
            </div>

            {accountTypeChanged && (
              <Alert variant={isSelfDemotion ? 'destructive' : 'default'}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {isSelfDemotion
                    ? 'Você não pode rebaixar sua própria conta de Interno para Cliente.'
                    : accountType === 'internal'
                      ? 'Ao virar Interno, este usuário ganha acesso global ao sistema e perde vínculos com empresas.'
                      : 'Ao virar Cliente, este usuário perde acesso global e ficará restrito à empresa selecionada.'}
                </AlertDescription>
              </Alert>
            )}

            {accountType === 'client' && (
              <>
                <div className="space-y-1.5">
                  <Label>Empresa *</Label>
                  <Select value={clientId} onValueChange={setClientId}>
                    <SelectTrigger><SelectValue placeholder="Selecione uma empresa" /></SelectTrigger>
                    <SelectContent>
                      {clients.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Papel no portal</Label>
                  <Select value={portalRole} onValueChange={setPortalRole}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {portalRoles.map((r) => (
                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!canSave || updateUser.isPending}>
            {updateUser.isPending && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
            Salvar alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
