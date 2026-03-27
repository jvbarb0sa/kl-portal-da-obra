import { useState } from 'react';
import { useUserStore, addUser, updateUser, updateUserStatus, deleteUser } from '@/stores/userStore';
import { supabase } from '@/integrations/supabase/client';
import { useClientStore } from '@/stores/clientStore';
import { getStoreProjects } from '@/stores/projectStore';
import { StatusBadge } from '@/components/StatusBadge';
import { InviteUserWizard, type InviteFormData } from '@/components/InviteUserWizard';
import { ManageProjectsDialog } from '@/components/ManageProjectsDialog';
import { useIsMobile } from '@/hooks/use-mobile';
import type { UserStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, MoreHorizontal, Copy, Pencil, Trash2, ShieldCheck, ShieldOff, ShieldAlert, ShieldX, Search, FolderKanban, Send, Mail, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import { PageHero } from '@/components/PageHero';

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
  const isMobile = useIsMobile();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  const [wizardOpen, setWizardOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editData, setEditData] = useState<InviteFormData | undefined>();
  const [manageProjectsUser, setManageProjectsUser] = useState<string | null>(null);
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

  function openInvite() { setEditId(null); setEditData(undefined); setWizardOpen(true); }
  function openEdit(id: string) {
    const u = users.find((x) => x.id === id);
    if (!u) return;
    setEditData({ companyId: u.companyId, projectIds: [...u.projectIds], name: u.name, email: u.email, role: u.role, phone: u.phone || '', portalRole: u.portalRole });
    setEditId(id);
    setWizardOpen(true);
  }

  async function handleWizardSubmit(data: InviteFormData) {
    if (editId) {
      updateUser(editId, { name: data.name, email: data.email, role: data.role, phone: data.phone || undefined, companyId: data.companyId, projectIds: data.projectIds, portalRole: data.portalRole });
      toast({ title: 'Usuário atualizado' });
    } else {
      // Call edge function to create real auth user + link to client_users
      try {
        const { data: result, error } = await supabase.functions.invoke('invite-user', {
          body: {
            email: data.email,
            fullName: data.name,
            title: data.role,
            phone: data.phone || '',
            clientId: data.companyId,
            projectIds: data.projectIds,
            portalRole: data.portalRole,
          },
        });

        if (error) throw error;
        if (result?.error) throw new Error(result.error);

        // Also add to local store for immediate UI update
        addUser({ name: data.name, email: data.email, role: data.role, phone: data.phone || undefined, companyId: data.companyId, projectIds: data.projectIds, portalRole: data.portalRole, accountType: 'client' });
        toast({ title: 'Convite enviado', description: `Convite enviado para ${data.email}` });
      } catch (err: any) {
        console.error('Invite error:', err);
        toast({ title: 'Erro ao convidar', description: err?.message || 'Tente novamente.', variant: 'destructive' });
      }
    }
    setEditId(null); setEditData(undefined);
  }

  function handleDelete() { if (!deleteId) return; deleteUser(deleteId); setDeleteId(null); toast({ title: 'Usuário removido' }); }
  function handleResendInvite(userId: string) { const u = users.find((x) => x.id === userId); if (!u) return; toast({ title: 'Convite reenviado', description: `Convite reenviado para ${u.email}` }); }
  function copyActivationLink(userId: string) { navigator.clipboard.writeText(`${window.location.origin}/activate?token=${userId}`).then(() => { toast({ title: 'Link copiado' }); }); }
  function handleStatusChange(userId: string, status: UserStatus) {
    updateUserStatus(userId, status);
    const labels: Record<UserStatus, string> = { active: 'Ativado', invited: 'Convite reenviado', suspended: 'Suspenso', revoked: 'Revogado' };
    toast({ title: `Status: ${labels[status]}` });
  }

  const managingUser = manageProjectsUser ? users.find((u) => u.id === manageProjectsUser) : null;

  return (
    <div className="p-4 md:p-7 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: '-0.3px' }}>Gestão de Usuários</h1>
          <p className="text-[13px] text-muted-foreground mt-1">{users.length} usuários cadastrados</p>
        </div>
        <Button onClick={openInvite} className="gap-2" size={isMobile ? 'sm' : 'default'}>
          <UserPlus className="h-4 w-4" />
          <span className="hidden sm:inline">Convidar Usuário</span>
          <span className="sm:hidden">Convidar</span>
        </Button>
      </div>

      {/* Tabs, scrollable on mobile */}
      <Tabs value={tab} onValueChange={setTab}>
        <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <TabsList className="w-max">
            {statusTabs.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="text-xs md:text-sm">
                {t.label} ({counts(t.value)})
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      {/* Search */}
      <div className="relative md:max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome ou email..." className="pl-9" />
      </div>

      {/* Mobile: Cards */}
      {isMobile ? (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-12 text-sm">Nenhum usuário encontrado.</p>
          )}
          {filtered.map((u) => (
            <div key={u.id} className="panel p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground truncate">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.role}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={u.status} />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(u.id)}>
                        <Pencil className="h-4 w-4 mr-2" /> Editar
                      </DropdownMenuItem>
                      {u.status === 'invited' && (
                        <DropdownMenuItem onClick={() => handleResendInvite(u.id)}>
                          <Send className="h-4 w-4 mr-2" /> Reenviar convite
                        </DropdownMenuItem>
                      )}
                      {u.status === 'invited' && (
                        <DropdownMenuItem onClick={() => copyActivationLink(u.id)}>
                          <Copy className="h-4 w-4 mr-2" /> Copiar link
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
                          <ShieldX className="h-4 w-4 mr-2" /> Revogar
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(u.id)}>
                        <Trash2 className="h-4 w-4 mr-2" /> Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3 w-3" />
                  <span className="font-mono-data">{u.email}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="h-3 w-3" />
                  <span>{clientMap[u.companyId]?.company || '-'}</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px]">{portalRoleLabels[u.portalRole] || u.portalRole}</span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted text-xs font-mono-data">
                    <FolderKanban className="h-3 w-3" />
                    {u.projectIds.length}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Desktop: Table */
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
                  <TableCell>{clientMap[u.companyId]?.company || '-'}</TableCell>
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
                    {u.lastAccessAt ? format(new Date(u.lastAccessAt), 'dd/MM/yyyy') : '-'}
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
      )}

      <InviteUserWizard open={wizardOpen} onOpenChange={setWizardOpen} onSubmit={handleWizardSubmit} initialData={editData} editMode={!!editId} />
      {managingUser && (
        <ManageProjectsDialog
          open={!!manageProjectsUser}
          onOpenChange={(open) => { if (!open) setManageProjectsUser(null); }}
          companyId={managingUser.companyId}
          currentProjectIds={managingUser.projectIds}
          onSave={(pids) => { updateUser(managingUser.id, { projectIds: pids }); toast({ title: 'Obras atualizadas' }); setManageProjectsUser(null); }}
        />
      )}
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
