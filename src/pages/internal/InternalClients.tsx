import { useState, useMemo } from 'react';
import { useClientStore } from '@/stores/clientStore';
import { useProjectStore } from '@/stores/projectStore';
import { useUpdateClient, useDeleteClient } from '@/hooks/useSupabaseMutations';
import { CreateClientDialog } from '@/components/CreateClientDialog';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { PageHero } from '@/components/PageHero';
import { Building2, MoreHorizontal, Mail, LayoutGrid, Search, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { CguPanel } from '@/components/CguPanel';

export default function InternalClients() {
  const { clients } = useClientStore();
  const { projects } = useProjectStore();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const updateClientMutation = useUpdateClient();
  const deleteClientMutation = useDeleteClient();

  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [editName, setEditName] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editCnpj, setEditCnpj] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = search.trim()
    ? clients.filter((c) => {
        const q = search.toLowerCase();
        return c.company.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
      })
    : clients;

  const projectCountMap = projects.reduce<Record<string, number>>((acc, p) => {
    acc[p.clientId] = (acc[p.clientId] || 0) + 1;
    return acc;
  }, {});

  function openEdit(id: string) {
    const c = clients.find((x) => x.id === id);
    if (!c) return;
    setEditId(id); setEditName(c.name); setEditCompany(c.company);
    setEditCnpj(c.cnpj || ''); setEditEmail(c.email); setEditPhone(c.phone || '');
  }

  function handleEditSave() {
    if (!editId || !editName.trim() || !editCompany.trim() || !editEmail.trim()) {
      toast({ title: 'Preencha os campos obrigatórios', variant: 'destructive' }); return;
    }
    updateClientMutation.mutate(
      { id: editId, name: editName.trim(), company: editCompany.trim(), cnpj: editCnpj.trim() || undefined, email: editEmail.trim(), phone: editPhone.trim() || undefined },
      { onSuccess: () => setEditId(null) }
    );
  }

  function handleDelete() {
    if (!deleteId) return;
    const c = clients.find((x) => x.id === deleteId);
    if ((projectCountMap[deleteId] || 0) > 0) {
      toast({ title: 'Não é possível excluir', description: `"${c?.company}" possui projetos vinculados.`, variant: 'destructive' });
      setDeleteId(null); return;
    }
    deleteClientMutation.mutate(deleteId, { onSuccess: () => setDeleteId(null), onError: () => setDeleteId(null) });
  }

  return (
    <div className="p-5 md:p-7 space-y-6">
      <PageHero title="Gestão de Empresas" subtitle={`${clients.length} empresas cadastradas`}>
        <Button onClick={() => setCreateOpen(true)} className="gap-2" size={isMobile ? 'sm' : 'default'}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Nova Empresa</span>
          <span className="sm:hidden">Nova</span>
        </Button>
      </PageHero>

      <div className="relative md:max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar empresa, contato ou email..." className="pl-9" />
      </div>

      {/* Mobile: Cards */}
      {isMobile ? (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12">
              {clients.length === 0 ? (
                <div className="flex flex-col items-center gap-3">
                  <Building2 className="h-10 w-10 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">Nenhuma empresa cadastrada.</p>
                  <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5">
                    <Plus className="h-4 w-4" /> Nova Empresa
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma empresa encontrada.</p>
              )}
            </div>
          )}
          {filtered.map((c) => (
            <div key={c.id} className="panel p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-9 w-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <Building2 className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{c.company}</p>
                    <p className="text-xs text-muted-foreground">{c.name}</p>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEdit(c.id)}>
                      <Pencil className="h-4 w-4 mr-2" /> Editar
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(c.id)}>
                      <Trash2 className="h-4 w-4 mr-2" /> Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                {c.cnpj && <p className="font-mono-data">{c.cnpj}</p>}
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3 w-3" />
                  <span className="font-mono-data">{c.email}</span>
                </div>
                {c.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3" />
                    <span className="font-mono-data">{c.phone}</span>
                  </div>
                )}
                <div className="flex items-center justify-end mt-1">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted text-xs font-mono-data">
                    <LayoutGrid className="h-3 w-3" />
                    {projectCountMap[c.id] || 0} projetos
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
                <TableHead>Empresa</TableHead>
                <TableHead>CNPJ</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Projetos</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                    {clients.length === 0 ? (
                      <div className="flex flex-col items-center gap-3">
                        <Building2 className="h-10 w-10 text-muted-foreground/40" />
                        <p>Nenhuma empresa cadastrada ainda.</p>
                        <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5">
                          <Plus className="h-4 w-4" /> Nova Empresa
                        </Button>
                      </div>
                    ) : (
                      'Nenhuma empresa encontrada.'
                    )}
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">{c.company}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono-data text-xs">{c.cnpj || '-'}</TableCell>
                  <TableCell>{c.name}</TableCell>
                  <TableCell className="font-mono-data text-xs">{c.email}</TableCell>
                  <TableCell className="font-mono-data text-xs">{c.phone || '-'}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted text-xs font-mono-data">
                      <LayoutGrid className="h-3 w-3" />
                      {projectCountMap[c.id] || 0}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(c.id)}>
                          <Pencil className="h-4 w-4 mr-2" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(c.id)}>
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

      <CreateClientDialog open={createOpen} onOpenChange={setCreateOpen} />
      <Dialog open={!!editId} onOpenChange={(open) => { if (!open) setEditId(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Editar Empresa</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Nome do contato *</Label><Input value={editName} onChange={(e) => setEditName(e.target.value)} /></div>
              <div className="space-y-2"><Label>Empresa *</Label><Input value={editCompany} onChange={(e) => setEditCompany(e.target.value)} /></div>
              <div className="space-y-2"><Label>CNPJ</Label><Input value={editCnpj} onChange={(e) => setEditCnpj(e.target.value)} placeholder="00.000.000/0000-00" /></div>
              <div className="space-y-2"><Label>Email *</Label><Input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} /></div>
              <div className="space-y-2 sm:col-span-2"><Label>Telefone</Label><Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} /></div>
            </div>
            <div className="pt-5 mt-1 border-t border-border">
              <Label className="mb-3 block">Portal da Transparência (CGU)</Label>
              <CguPanel cnpj={editCnpj} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditId(null)}>Cancelar</Button>
            <Button onClick={handleEditSave}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={!!deleteId} onOpenChange={(open) => { if (!open) { setDeleteId(null); setDeleteConfirmName(''); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir empresa?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <span className="block">Esta ação não pode ser desfeita. Todos os dados da empresa serão removidos permanentemente.</span>
              <span className="block text-sm">Para confirmar, digite <span className="font-semibold text-foreground">"{clients.find(c => c.id === deleteId)?.company}"</span> abaixo:</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={deleteConfirmName}
            onChange={(e) => setDeleteConfirmName(e.target.value)}
            placeholder="Digite o nome da empresa"
            className="mt-1"
            autoFocus
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmName('')}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteClientMutation.isPending || deleteConfirmName !== clients.find(c => c.id === deleteId)?.company}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 disabled:opacity-40"
            >
              {deleteClientMutation.isPending ? 'Excluindo...' : 'Excluir permanentemente'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
