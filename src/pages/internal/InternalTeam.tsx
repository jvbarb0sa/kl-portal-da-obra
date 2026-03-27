import { useState } from 'react';
import { getStoreStages, useProjectStore } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { useAddTeamMember, useUpdateTeamMember, useDeleteTeamMember } from '@/hooks/useSupabaseMutations';
import { EmptyState } from '@/components/EmptyState';
import { PageHero } from '@/components/PageHero';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import type { TeamMember } from '@/types';
import { Envelope, PencilSimple, Plus, Trash, Users } from '@phosphor-icons/react';

const statusDotColor: Record<string, string> = {
  pending: 'bg-muted-foreground',
  in_progress: 'bg-blue-500',
  completed: 'bg-emerald-500',
  blocked: 'bg-destructive',
};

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

  return (
    <div className="p-4 md:p-8 space-y-6">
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teamMembers.map((member, i) => {
            const memberStages = stages.filter(s => s.leaderId === member.id);
            const initials = member.name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase();

            return (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="group relative bg-card border border-border rounded-[14px] p-5 hover:shadow-md hover:-translate-y-px transition-all duration-200"
              >
                {/* Hover actions */}
                <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={() => openEdit(member)}
                    className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <PencilSimple className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                  <button
                    onClick={() => setDeleteMember(member)}
                    className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-destructive/10 transition-colors"
                  >
                    <Trash className="h-3.5 w-3.5 text-destructive" />
                  </button>
                </div>

                {/* Avatar + Identity */}
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className="h-14 w-14 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(15,31,61,0.06)' }}
                  >
                    <span className="font-mono-data font-extrabold text-base" style={{ color: '#0f1f3d' }}>
                      {initials}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold truncate" style={{ fontSize: 15, color: '#0d1829', letterSpacing: '-0.01em' }}>
                      {member.name}
                    </p>
                    <p className="font-medium truncate" style={{ fontSize: 13, color: '#4a5568' }}>
                      {member.role}
                    </p>
                  </div>
                </div>

                {/* Email row */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: '#f8fafc' }}
                  >
                    <Envelope className="h-3.5 w-3.5" style={{ color: '#a0aec0' }} />
                  </div>
                  <span className="truncate" style={{ fontSize: 12, color: '#a0aec0' }}>
                    {member.email}
                  </span>
                </div>

                {/* Stages section */}
                {memberStages.length > 0 && (
                  <div className="border-t border-border pt-4">
                    <p className="uppercase tracking-wider font-semibold mb-3" style={{ fontSize: 10, color: '#a0aec0', letterSpacing: '0.08em' }}>
                      Etapas Atribuídas ({memberStages.length})
                    </p>
                    <div className="space-y-2.5">
                      {memberStages.slice(0, 3).map((stage) => {
                        const project = projects.find(p => p.id === stage.projectId);
                        return (
                          <div key={stage.id} className="flex items-center gap-2.5">
                            <span className={`h-2 w-2 rounded-full shrink-0 ${statusDotColor[stage.status] || 'bg-muted-foreground'}`} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium" style={{ fontSize: 13, color: '#0d1829' }}>{stage.name}</p>
                              <p className="truncate" style={{ fontSize: 11, color: '#a0aec0' }}>{project?.name}</p>
                            </div>
                            <span
                              className="shrink-0 rounded-md px-2 py-0.5 font-medium"
                              style={{
                                fontSize: 10,
                                color: '#4a5568',
                                background: '#f1f5f9',
                              }}
                            >
                              {statusLabel[stage.status] || stage.status}
                            </span>
                          </div>
                        );
                      })}
                      {memberStages.length > 3 && (
                        <p style={{ fontSize: 11, color: '#a0aec0' }}>
                          +{memberStages.length - 3} mais
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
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
