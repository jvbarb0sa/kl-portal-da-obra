import { useState } from 'react';
import { useUserStore, addUser, updateUserStatus, updateUser } from '@/stores/userStore';
import { useProjectStore } from '@/stores/projectStore';
import { clients } from '@/data/mock';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Plus, MoreHorizontal, Send, Pencil, ShieldOff, ShieldX, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Checkbox } from '@/components/ui/checkbox';
import type { InvitedUser, UserStatus } from '@/types';

const statusLabels: Record<UserStatus, string> = {
  invited: 'Convidado',
  active: 'Ativo',
  suspended: 'Suspenso',
  revoked: 'Revogado',
};

const statusColors: Record<UserStatus, string> = {
  invited: 'bg-chart-3/10 text-chart-3',
  active: 'bg-primary/10 text-primary',
  suspended: 'bg-status-cooling/10 text-status-cooling',
  revoked: 'bg-destructive/10 text-destructive',
};

const InternalUsers = () => {
  const { users } = useUserStore();
  const { projects } = useProjectStore();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<InvitedUser | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ user: InvitedUser; action: 'suspend' | 'revoke' } | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCompanyId, setFormCompanyId] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formProjectIds, setFormProjectIds] = useState<string[]>([]);

  const resetForm = () => {
    setFormName(''); setFormEmail(''); setFormCompanyId(''); setFormRole(''); setFormProjectIds([]);
    setEditingUser(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (user: InvitedUser) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormCompanyId(user.companyId);
    setFormRole(user.role);
    setFormProjectIds(user.projectIds);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!formName.trim() || !formEmail.trim() || !formCompanyId || !formRole.trim()) {
      toast({ title: 'Preencha todos os campos obrigatórios', variant: 'destructive' });
      return;
    }
    const company = clients.find(c => c.id === formCompanyId)?.company || '';

    if (editingUser) {
      updateUser(editingUser.id, {
        name: formName, email: formEmail, company, companyId: formCompanyId,
        role: formRole, projectIds: formProjectIds,
      });
      toast({ title: 'Usuário atualizado' });
    } else {
      const user = addUser({
        name: formName, email: formEmail, company, companyId: formCompanyId,
        role: formRole, projectIds: formProjectIds,
      });
      toast({
        title: 'Convite criado',
        description: `Link de ativação: /activate?token=${user.inviteToken}`,
      });
    }
    setDialogOpen(false);
    resetForm();
  };

  const handleResend = (user: InvitedUser) => {
    toast({ title: 'Convite reenviado', description: `Link: /activate?token=${user.inviteToken}` });
  };

  const handleConfirmAction = () => {
    if (!confirmAction) return;
    const { user, action } = confirmAction;
    const newStatus: UserStatus = action === 'suspend' ? 'suspended' : 'revoked';
    updateUserStatus(user.id, newStatus);
    toast({ title: `Acesso ${action === 'suspend' ? 'suspenso' : 'revogado'}`, description: user.name });
    setConfirmAction(null);
  };

  const handleReactivate = (user: InvitedUser) => {
    updateUserStatus(user.id, 'active');
    toast({ title: 'Acesso reativado', description: user.name });
  };

  const toggleProject = (projectId: string) => {
    setFormProjectIds(prev =>
      prev.includes(projectId) ? prev.filter(id => id !== projectId) : [...prev, projectId]
    );
  };

  // Filter projects by selected company
  const companyProjects = projects.filter(p => p.clientId === formCompanyId);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Usuários Convidados</h1>
          <p className="text-sm text-muted-foreground mt-1">{users.length} usuários cadastrados</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Convidar Usuário
        </Button>
      </div>

      <div className="panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Projetos</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Último Acesso</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map(user => (
              <TableRow key={user.id}>
                <TableCell className="font-medium text-foreground">{user.name}</TableCell>
                <TableCell className="text-muted-foreground text-xs">{user.email}</TableCell>
                <TableCell className="text-sm">{user.company}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {user.projectIds.map(pid => {
                      const p = projects.find(pr => pr.id === pid);
                      return p ? (
                        <span key={pid} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{p.name}</span>
                      ) : null;
                    })}
                  </div>
                </TableCell>
                <TableCell className="text-sm">{user.role}</TableCell>
                <TableCell>
                  <span className={`text-[11px] font-medium px-2 py-1 rounded-full ${statusColors[user.status]}`}>
                    {statusLabels[user.status]}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {user.lastAccessAt ? format(new Date(user.lastAccessAt), "dd/MM/yy HH:mm", { locale: ptBR }) : '—'}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(user)}>
                        <Pencil className="h-3.5 w-3.5 mr-2" /> Editar
                      </DropdownMenuItem>
                      {user.status === 'invited' && (
                        <DropdownMenuItem onClick={() => handleResend(user)}>
                          <Send className="h-3.5 w-3.5 mr-2" /> Reenviar Convite
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      {(user.status === 'suspended' || user.status === 'revoked') && (
                        <DropdownMenuItem onClick={() => handleReactivate(user)}>
                          <ShieldCheck className="h-3.5 w-3.5 mr-2" /> Reativar
                        </DropdownMenuItem>
                      )}
                      {user.status === 'active' && (
                        <DropdownMenuItem onClick={() => setConfirmAction({ user, action: 'suspend' })}>
                          <ShieldOff className="h-3.5 w-3.5 mr-2" /> Suspender
                        </DropdownMenuItem>
                      )}
                      {user.status !== 'revoked' && (
                        <DropdownMenuItem className="text-destructive" onClick={() => setConfirmAction({ user, action: 'revoke' })}>
                          <ShieldX className="h-3.5 w-3.5 mr-2" /> Revogar Acesso
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(v) => { if (!v) resetForm(); setDialogOpen(v); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingUser ? 'Editar Usuário' : 'Convidar Usuário'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input value={formName} onChange={e => setFormName(e.target.value)} placeholder="Nome completo" />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input type="email" value={formEmail} onChange={e => setFormEmail(e.target.value)} placeholder="email@empresa.com" disabled={!!editingUser} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Empresa</Label>
                <Select value={formCompanyId} onValueChange={v => { setFormCompanyId(v); setFormProjectIds([]); }}>
                  <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                  <SelectContent>
                    {clients.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Cargo</Label>
                <Input value={formRole} onChange={e => setFormRole(e.target.value)} placeholder="Ex: Diretor, Gerente..." />
              </div>
            </div>
            {formCompanyId && companyProjects.length > 0 && (
              <div className="space-y-2">
                <Label>Projetos Vinculados</Label>
                <div className="space-y-2 p-3 rounded-md border border-border">
                  {companyProjects.map(p => (
                    <label key={p.id} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={formProjectIds.includes(p.id)}
                        onCheckedChange={() => toggleProject(p.id)}
                      />
                      <span className="text-sm">{p.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancelar</Button>
            <Button onClick={handleSave}>{editingUser ? 'Salvar' : 'Enviar Convite'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm suspend/revoke */}
      <AlertDialog open={!!confirmAction} onOpenChange={v => { if (!v) setConfirmAction(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.action === 'suspend' ? 'Suspender acesso' : 'Revogar acesso'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.action === 'suspend'
                ? `O usuário ${confirmAction?.user.name} não poderá acessar o portal enquanto estiver suspenso. Você pode reativar depois.`
                : `O acesso de ${confirmAction?.user.name} será revogado permanentemente. Esta ação pode ser revertida manualmente.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmAction} className={confirmAction?.action === 'revoke' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''}>
              {confirmAction?.action === 'suspend' ? 'Suspender' : 'Revogar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default InternalUsers;
