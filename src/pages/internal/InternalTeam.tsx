import { useState } from 'react';
import { getStoreStages, useProjectStore } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { useAddTeamMember, useUpdateTeamMember, useDeleteTeamMember } from '@/hooks/useSupabaseMutations';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { useIsMobile } from '@/hooks/use-mobile';
import { Mail, Plus, Users, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { TeamMember } from '@/types';

const InternalTeam = () => {
  const { members: teamMembers } = useTeamStore();
  const { projects } = useProjectStore();
  const stages = getStoreStages();
  const isMobile = useIsMobile();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');

  // Edit state
  const [editMember, setEditMember] = useState<TeamMember | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // Delete state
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

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6 md:mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Equipe</h1>
          <p className="text-sm text-muted-foreground mt-1">{teamMembers.length} membros ativos</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-1" />
          <span className="hidden sm:inline">Novo Membro</span>
          <span className="sm:hidden">Novo</span>
        </Button>
      </div>

      {teamMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum membro na equipe"
          description="Adicione membros da equipe para atribuí-los a etapas e projetos."
          actionLabel="Adicionar membro"
          onAction={() => setOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {teamMembers.map((member) => {
            const memberStages = stages.filter(s => s.leaderId === member.id);

            return (
              <div key={member.id} className="panel p-4 md:p-5 group relative">
                {/* Action buttons */}
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(member)}>
                    <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteMember(member)}>
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>

                <div className="flex items-start gap-3 md:gap-4 mb-3 md:mb-4">
                  <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="font-mono-data text-sm font-medium text-primary">
                      {member.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{member.name}</p>
                    <p className="text-xs text-muted-foreground">{member.role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 md:mb-4">
                  <Mail className="h-3 w-3" />
                  <span className="truncate">{member.email}</span>
                </div>

                {memberStages.length > 0 && (
                  <div className="border-t border-border pt-3">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
                      Etapas Atribuídas ({memberStages.length})
                    </p>
                    <div className="space-y-2">
                      {memberStages.slice(0, 3).map((stage) => {
                        const project = projects.find(p => p.id === stage.projectId);
                        return (
                          <div key={stage.id} className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs text-foreground truncate">{stage.name}</p>
                              <p className="text-xs text-muted-foreground truncate">{project?.name}</p>
                            </div>
                            <StatusBadge status={stage.status} className="text-[10px] shrink-0" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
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
