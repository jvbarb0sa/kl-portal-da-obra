import { useState } from 'react';
import { useUserStore, addUser, updateUser, updateUserStatus, deleteUser } from '@/stores/userStore';
import { useClientStore } from '@/stores/clientStore';
import { getStoreProjects } from '@/stores/projectStore';
import { StatusBadge } from '@/components/StatusBadge';
import { InviteUserWizard, type InviteFormData } from '@/components/InviteUserWizard';
import { ManageProjectsDialog } from '@/components/ManageProjectsDialog';
import type { UserStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, MoreHorizontal, Copy, Pencil, Trash2, ShieldCheck, ShieldOff, ShieldAlert, ShieldX, Search, FolderKanban, Send } from 'lucide-react';
import { format } from 'date-fns';

const statusTabs: { value: string; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'invited', label: 'Convidados' },
  { value: 'active', label: 'Ativos' },
  { value: 'suspended', label: 'Suspensos' },
  { value: 'revoked', label: 'Revogados' },
];

const portalRoleLabels: Record<string, string> = {
  contato_principal: 'Contato Principal',
  acompanhante: 'Acompanhante',
  aprovador: 'Aprovador',
  observador: 'Observador',
};

export default function InternalUsers() {
  const { users } = useUserStore();
  const { toast } = useToast();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  // Wizard state
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editData, setEditData] = useState<InviteFormData | undefined>();

  // Manage projects dialog
  const [manageProjectsUser, setManageProjectsUser] = useState<string | null>(null);

  // Delete dialog
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const byStatus = tab === 'all' ? users : users.filter((u) => u.status === tab);
  const filtered = search.trim()
    ? byStatus.filter((u) => {
        const q = search.toLowerCase();
        return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      })
    : byStatus;
  const counts = (s: string) => s === 'all' ? users.length : users.filter((u) => u.status === s).length;

  const { clients } = useClientStore();
  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));
  const projectMap = Object.fromEntries(getStoreProjects().map((p) => [p.id, p]));

  function openInvite() {
    setEditId(null);
    setEditData(undefined);
    setWizardOpen(true);
  }

  function openEdit(id: string) {
    const u = users.find((x) => x.id === id);
    if (!u) return;
    setEditData({
      companyId: u.companyId,
      projectIds: [...u.projectIds],
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone || '',
      portalRole: u.portalRole,
    });
    setEditId(id);
    setWizardOpen(true);
  }

  function handleWizardSubmit(data: InviteFormData) {
    if (editId) {
      updateUser(editId, {
        name: data.name, email: data.email, role: data.role,
        phone: data.phone || undefined, companyId: data.companyId,
        projectIds: data.projectIds, portalRole: data.portalRole,
      });
      toast({ title: 'Usuário atualizado' });
    } else {
      addUser({
        name: data.name, email: data.email, role: data.role,
        phone: data.phone || undefined, companyId: data.companyId,
        projectIds: data.projectIds, portalRole: data.portalRole,
        accountType: 'client',
      });
      toast({ title: 'Convite enviado', description: `Convite enviado para ${data.email}` });
    }
    setEditId(null);
    setEditData(undefined);
  }

  function handleDelete() {
    if (!deleteId) return;
    deleteUser(deleteId);
    setDeleteId(null);
    toast({ title: 'Usuário removido' });
  }

  function handleResendInvite(userId: string) {
    const u = users.find((x) => x.id === userId);
    if (!u) return;
    toast({ title: 'Convite reenviado', description: `Convite reenviado para ${u.email}` });
  }

  function copyActivationLink(userId: string) {
    const link = `${window.location.origin}/activate?token=${userId}`;
    navigator.clipboard.writeText(link).then(() => {
      toast({ title: 'Link copiado', description: link });
    });
  }

  function handleStatusChange(userId: string, status: UserStatus) {
    updateUserStatus(userId, status);
    const labels: Record<UserStatus, string> = {
      active: 'Ativado', invited: 'Convite reenviado', suspended: 'Suspenso', revoked: 'Revogado',
    };
    toast({ title: `Status: ${labels[status]}` });
  }

  const managingUser = manageProjectsUser ? users.find((u) => u.id === manageProjectsUser) : null;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-foreground">Gestão de Usuários</h1>
          <p className="text-sm text-muted-foreground mt-1">{users.length} usuários cadastrados</p>
        </div>
        <Button onClick={openInvite} className="gap-2">
          <UserPlus className="h-4 w-4" />
          Convidar Usuário
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {statusTabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label} ({counts(t.value)})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome ou email..."
          className="pl-9"
        />
      </div>

      {/* Table */}
      <div className="border border-border rounded-lg bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Obras</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Último acesso</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground py-12">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell className="font-mono-data text-xs">{u.email}</TableCell>
                <TableCell>{u.role}</TableCell>
                <TableCell>{clientMap[u.companyId]?.company || '—'}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted text-xs font-mono-data">
                    <FolderKanban className="h-3 w-3" />
                    {u.projectIds.length}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-xs">{portalRoleLabels[u.portalRole] || u.portalRole}</span>
                </TableCell>
                <TableCell><StatusBadge status={u.status} /></TableCell>
                <TableCell className="font-mono-data text-xs">
                  {u.lastAccessAt ? format(new Date(u.lastAccessAt), 'dd/MM/yyyy') : '—'}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(u.id)}>
                        <Pencil className="h-4 w-4 mr-2" /> Editar usuário
                      </DropdownMenuItem>
                      {u.status === 'invited' && (
                        <DropdownMenuItem onClick={() => handleResendInvite(u.id)}>
                          <Send className="h-4 w-4 mr-2" /> Reenviar convite
                        </DropdownMenuItem>
                      )}
                      {u.status === 'invited' && (
                        <DropdownMenuItem onClick={() => copyActivationLink(u.id)}>
                          <Copy className="h-4 w-4 mr-2" /> Copiar link de ativação
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => setManageProjectsUser(u.id)}>
                        <FolderKanban className="h-4 w-4 mr-2" /> Gerenciar obras
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {u.status !== 'active' && (
                        <DropdownMenuItem onClick={() => handleStatusChange(u.id, 'active')}>
                          <ShieldCheck className="h-4 w-4 mr-2" /> Ativar
                        </DropdownMenuItem>
                      )}
                      {u.status !== 'suspended' && u.status !== 'revoked' && (
                        <DropdownMenuItem onClick={() => handleStatusChange(u.id, 'suspended')}>
                          <ShieldAlert className="h-4 w-4 mr-2" /> Suspender
                        </DropdownMenuItem>
                      )}
                      {u.status !== 'revoked' && (
                        <DropdownMenuItem onClick={() => handleStatusChange(u.id, 'revoked')}>
                          <ShieldX className="h-4 w-4 mr-2" /> Revogar acesso
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(u.id)}>
                        <Trash2 className="h-4 w-4 mr-2" /> Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Invite / Edit Wizard */}
      <InviteUserWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        onSubmit={handleWizardSubmit}
        initialData={editData}
        editMode={!!editId}
      />

      {/* Manage Projects Dialog */}
      {managingUser && (
        <ManageProjectsDialog
          open={!!manageProjectsUser}
          onOpenChange={(open) => { if (!open) setManageProjectsUser(null); }}
          companyId={managingUser.companyId}
          currentProjectIds={managingUser.projectIds}
          onSave={(pids) => {
            updateUser(managingUser.id, { projectIds: pids });
            toast({ title: 'Obras atualizadas' });
            setManageProjectsUser(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => { if (!open) setDeleteId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir usuário?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita. O usuário perderá o acesso ao sistema.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
