import { useState } from 'react';
import { useUserStore, addUser, updateUser, updateUserStatus, deleteUser } from '@/stores/userStore';
import { clients, projects as allProjects } from '@/data/mock';
import { StatusBadge } from '@/components/StatusBadge';
import type { UserStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, MoreHorizontal, Copy, Pencil, Trash2, ShieldCheck, ShieldOff, ShieldAlert, ShieldX, Search } from 'lucide-react';
import { format } from 'date-fns';

const statusTabs: { value: string; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'invited', label: 'Convidados' },
  { value: 'active', label: 'Ativos' },
  { value: 'suspended', label: 'Suspensos' },
  { value: 'revoked', label: 'Revogados' },
];

const statusActions: { status: UserStatus; label: string; icon: React.ElementType }[] = [
  { status: 'active', label: 'Ativar', icon: ShieldCheck },
  { status: 'suspended', label: 'Suspender', icon: ShieldAlert },
  { status: 'revoked', label: 'Revogar', icon: ShieldX },
  { status: 'invited', label: 'Reenviar convite', icon: ShieldOff },
];

type FormData = { name: string; email: string; role: string; phone: string; companyId: string; projectIds: string[] };
const emptyForm: FormData = { name: '', email: '', role: '', phone: '', companyId: '', projectIds: [] };

export default function InternalUsers() {
  const { users } = useUserStore();
  const { toast } = useToast();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({ ...emptyForm });

  const byStatus = tab === 'all' ? users : users.filter((u) => u.status === tab);
  const filtered = search.trim()
    ? byStatus.filter((u) => {
        const q = search.toLowerCase();
        return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      })
    : byStatus;
  const counts = (s: string) => s === 'all' ? users.length : users.filter((u) => u.status === s).length;

  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));
  const projectMap = Object.fromEntries(allProjects.map((p) => [p.id, p]));

  const companyProjects = form.companyId
    ? allProjects.filter((p) => p.clientId === form.companyId)
    : allProjects;

  function openInvite() {
    setForm({ ...emptyForm });
    setEditId(null);
    setInviteOpen(true);
  }

  function openEdit(id: string) {
    const u = users.find((x) => x.id === id);
    if (!u) return;
    setForm({ name: u.name, email: u.email, role: u.role, phone: u.phone || '', companyId: u.companyId, projectIds: [...u.projectIds] });
    setEditId(id);
    setInviteOpen(true);
  }

  function handleSave() {
    if (!form.name.trim() || !form.email.trim() || !form.companyId) {
      toast({ title: 'Campos obrigatórios', description: 'Preencha nome, email e empresa.', variant: 'destructive' });
      return;
    }
    if (editId) {
      updateUser(editId, { name: form.name, email: form.email, role: form.role, phone: form.phone || undefined, companyId: form.companyId, projectIds: form.projectIds });
      toast({ title: 'Usuário atualizado' });
    } else {
      addUser({ name: form.name, email: form.email, role: form.role, phone: form.phone || undefined, companyId: form.companyId, projectIds: form.projectIds });
      toast({ title: 'Convite enviado', description: `Convite enviado para ${form.email}` });
    }
    setInviteOpen(false);
  }

  function handleDelete() {
    if (!deleteId) return;
    deleteUser(deleteId);
    setDeleteId(null);
    toast({ title: 'Usuário removido' });
  }

  function copyActivationLink(userId: string) {
    const link = `${window.location.origin}/activate?token=${userId}`;
    navigator.clipboard.writeText(link).then(() => {
      toast({ title: 'Link copiado', description: link });
    });
  }

  function toggleProject(pid: string) {
    setForm((f) => ({
      ...f,
      projectIds: f.projectIds.includes(pid) ? f.projectIds.filter((x) => x !== pid) : [...f.projectIds, pid],
    }));
  }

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
              <TableHead>Projetos</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Convite</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-12">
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
                  <div className="flex flex-wrap gap-1">
                    {u.projectIds.map((pid) => (
                      <span key={pid} className="inline-flex items-center px-1.5 py-0.5 rounded bg-muted text-xs font-mono-data">
                        {projectMap[pid]?.name || pid}
                      </span>
                    ))}
                  </div>
                </TableCell>
                <TableCell><StatusBadge status={u.status} /></TableCell>
                <TableCell className="font-mono-data text-xs">{format(new Date(u.invitedAt), 'dd/MM/yyyy')}</TableCell>
                <TableCell>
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
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>Alterar status</DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                          {statusActions.filter((a) => a.status !== u.status).map((a) => (
                            <DropdownMenuItem key={a.status} onClick={() => { updateUserStatus(u.id, a.status); toast({ title: `Status alterado para ${a.label}` }); }}>
                              <a.icon className="h-4 w-4 mr-2" /> {a.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                      {u.status === 'invited' && (
                        <DropdownMenuItem onClick={() => copyActivationLink(u.id)}>
                          <Copy className="h-4 w-4 mr-2" /> Copiar link de ativação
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

      {/* Invite / Edit Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editId ? 'Editar Usuário' : 'Convidar Usuário'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Nome completo" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="email@empresa.com" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cargo</Label>
                <Input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} placeholder="Ex: Engenheiro" />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="(11) 99999-9999" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Empresa</Label>
              <Select value={form.companyId} onValueChange={(v) => setForm((f) => ({ ...f, companyId: v, projectIds: [] }))}>
                <SelectTrigger><SelectValue placeholder="Selecione a empresa" /></SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Projetos vinculados</Label>
              <div className="space-y-2 max-h-36 overflow-y-auto border border-border rounded-md p-3">
                {companyProjects.length === 0 && <p className="text-xs text-muted-foreground">Selecione uma empresa primeiro.</p>}
                {companyProjects.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox checked={form.projectIds.includes(p.id)} onCheckedChange={() => toggleProject(p.id)} />
                    {p.name}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave}>{editId ? 'Salvar' : 'Enviar Convite'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
