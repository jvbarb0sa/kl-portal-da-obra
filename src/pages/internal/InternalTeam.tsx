import { useState, useMemo } from 'react';
import { getStoreStages, useProjectStore } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { useAddTeamMember, useUpdateTeamMember, useDeleteTeamMember } from '@/hooks/useSupabaseMutations';
import { EmptyState } from '@/components/EmptyState';
import { PageHero } from '@/components/PageHero';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DataTable, type ColumnDef } from '@/components/ui/data-table';
import type { TeamMember } from '@/types';
import { Mail, Pencil, Plus, Trash2, Users } from 'lucide-react';

const statusLabel: Record<string, string> = {
  pending: 'Pendente',
  in_progress: 'Em andamento',
  completed: 'Concluída',
  blocked: 'Bloqueada',
};

const InternalTeam = () => {
  const { members: teamMembers } = useTeamStore();
  const { projects } = useProjectStore();
  const stages = getStoreStages();
  const isMobile = useIsMobile();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');

  const [editMember, setEditMember] = useState<TeamMember | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editEmail, setEditEmail] = useState('');

  const [deleteMember, setDeleteMember] = useState<TeamMember | null>(null);

  const addMember = useAddTeamMember();
  const updateMember = useUpdateTeamMember();
  const removeMember = useDeleteTeamMember();

  const handleSubmit = () => {
    if (!name.trim() || !role.trim() || !email.trim()) return;
    addMember.mutate(
      { name: name.trim(), role: role.trim(), email: email.trim() },
      {
        onSuccess: () => {
          setName(''); setRole(''); setEmail(''); setOpen(false);
        },
      }
    );
  };

  const openEdit = (member: TeamMember) => {
    setEditMember(member);
    setEditName(member.name);
    setEditRole(member.role);
    setEditEmail(member.email);
  };

  const handleEdit = () => {
    if (!editMember || !editName.trim() || !editRole.trim() || !editEmail.trim()) return;
    updateMember.mutate({ id: editMember.id, name: editName.trim(), role: editRole.trim(), email: editEmail.trim() });
    setEditMember(null);
  };

  const handleDelete = () => {
    if (!deleteMember) return;
    removeMember.mutate(deleteMember.id);
    setDeleteMember(null);
  };

  /* ── DataTable columns ── */
  const columns = useMemo<ColumnDef<TeamMember, unknown>[]>(() => [
    {
      accessorKey: 'name',
      header: 'Membro',
      cell: ({ row }) => {
        const initials = row.original.name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase();
        return (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 bg-muted">
              <span className="font-mono-data font-bold text-xs text-foreground">{initials}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{row.original.name}</p>
              <p className="text-xs text-muted-foreground truncate">{row.original.role}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'email',
      header: 'E-mail',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{row.original.email}</span>
        </div>
      ),
    },
    {
      id: 'stages',
      header: 'Etapas',
      enableSorting: false,
      cell: ({ row }) => {
        const memberStages = stages.filter(s => s.leaderId === row.original.id);
        if (memberStages.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
              {memberStages.length} {memberStages.length === 1 ? 'etapa' : 'etapas'}
            </Badge>
            {memberStages.slice(0, 2).map(s => (
              <Badge key={s.id} variant="outline" className="text-[10px] px-2 py-0.5 max-w-[120px] truncate">
                {s.name}
              </Badge>
            ))}
            {memberStages.length > 2 && (
              <span className="text-[10px] text-muted-foreground">+{memberStages.length - 2}</span>
            )}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); openEdit(row.original); }}
            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
          >
            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setDeleteMember(row.original); }}
            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5 text-destructive" />
          </button>
        </div>
      ),
    },
  ], [stages]);

  /* ── Mobile card view ── */
  const mobileCards = (
    <div className="space-y-3">
      {teamMembers.map((member) => {
        const initials = member.name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase();
        const memberStages = stages.filter(s => s.leaderId === member.id);
        return (
          <div key={member.id} className="bg-card border border-border rounded-[6px] p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-[6px] flex items-center justify-center shrink-0 bg-muted">
                <span className="font-mono-data font-bold text-sm text-foreground">{initials}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground truncate">{member.name}</p>
                <p className="text-xs text-muted-foreground truncate">{member.role}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(member)} className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted"><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></button>
                <button onClick={() => setDeleteMember(member)} className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Mail className="h-3.5 w-3.5" />
              <span className="truncate">{member.email}</span>
            </div>
            {memberStages.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <Badge variant="secondary" className="text-[10px]">{memberStages.length} etapa{memberStages.length > 1 ? 's' : ''}</Badge>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="p-5 md:p-7 space-y-6">
      <PageHero
        title="Equipe"
        subtitle={`${teamMembers.length} membro${teamMembers.length !== 1 ? 's' : ''} ativo${teamMembers.length !== 1 ? 's' : ''}`}
      >
        <Button size="sm" onClick={() => setOpen(true)} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Novo Membro
        </Button>
      </PageHero>

      {teamMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum membro na equipe"
          description="Adicione membros da equipe para atribuí-los a etapas e projetos."
          actionLabel="Adicionar membro"
          onAction={() => setOpen(true)}
        />
      ) : isMobile ? (
        mobileCards
      ) : (
        <div className="panel overflow-hidden">
          <DataTable
            columns={columns}
            data={teamMembers}
            pageSize={15}
            onRowClick={openEdit}
            emptyMessage="Nenhum membro encontrado."
          />
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Membro da Equipe</DialogTitle>
            <DialogDescription>Preencha os dados do novo integrante.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome completo" />
            </div>
            <div className="space-y-2">
              <Label>Cargo</Label>
              <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Ex: Engenheiro Civil" />
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@empresa.com" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={!name.trim() || !role.trim() || !email.trim()}>Adicionar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editMember} onOpenChange={(v) => !v && setEditMember(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Membro</DialogTitle>
            <DialogDescription>Atualize os dados do integrante.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Nome completo" />
            </div>
            <div className="space-y-2">
              <Label>Cargo</Label>
              <Input value={editRole} onChange={(e) => setEditRole(e.target.value)} placeholder="Ex: Engenheiro Civil" />
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="email@empresa.com" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMember(null)}>Cancelar</Button>
            <Button onClick={handleEdit} disabled={!editName.trim() || !editRole.trim() || !editEmail.trim()}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteMember} onOpenChange={(v) => !v && setDeleteMember(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover membro?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteMember?.name} será removido da equipe. Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default InternalTeam;
