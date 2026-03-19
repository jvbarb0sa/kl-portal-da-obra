import { getProjectStages } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { formatCurrency } from '@/lib/utils';
import { useClientStore } from '@/stores/clientStore';
import { CreateClientDialog } from '@/components/CreateClientDialog';
import { useProjectStore, addProject, updateProject, deleteProject } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { Link } from 'react-router-dom';
import { Search, Plus, MoreHorizontal, Pencil, Trash2, FolderKanban } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog';
import type { Project } from '@/types';

const InternalProjects = () => {
  useChecklistStore();
  const { projects } = useProjectStore();
  const { clients } = useClientStore();
  const [createClientOpen, setCreateClientOpen] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState<string>('active');

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    getClient(p.clientId)?.company.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setName(''); setClientId(''); setDescription(''); setAddress('');
    setStartDate(''); setDeadline(''); setBudget(''); setStatus('active');
    setEditingProject(null);
  };

  const openEditDialog = (project: Project) => {
    setEditingProject(project);
    setName(project.name);
    setClientId(project.clientId);
    setDescription(project.description || '');
    setAddress(project.address || '');
    setStartDate(project.startDate);
    setDeadline(project.deadline);
    setBudget(String(project.budget));
    setStatus(project.status);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!name || !clientId || !deadline) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Nome, cliente e prazo são obrigatórios.', variant: 'destructive' });
      return;
    }

    if (editingProject) {
      updateProject(editingProject.id, {
        name,
        clientId,
        description,
        address,
        startDate: startDate || editingProject.startDate,
        deadline,
        budget: Number(budget) || 0,
        status: status as Project['status'],
      });
      toast({ title: 'Projeto atualizado', description: `"${name}" foi atualizado com sucesso.` });
    } else {
      addProject({
        name,
        clientId,
        description,
        address,
        startDate: startDate || new Date().toISOString().slice(0, 10),
        deadline,
        budget: Number(budget) || 0,
        status: status as Project['status'],
      });
      toast({ title: 'Projeto criado', description: `"${name}" foi adicionado com sucesso.` });
    }
    resetForm();
    setDialogOpen(false);
  };

  const handleDelete = () => {
    if (!deletingProject) return;
    deleteProject(deletingProject.id);
    toast({ title: 'Projeto excluído', description: `"${deletingProject.name}" foi removido.` });
    setDeletingProject(null);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Projetos</h1>
          <p className="text-sm text-muted-foreground mt-1">{projects.length} projetos cadastrados</p>
        </div>
        <Button className="gap-2" onClick={() => { resetForm(); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" />
          Novo Projeto
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Nenhum projeto cadastrado"
          description="Crie seu primeiro projeto para começar a gerenciar obras, equipes e cronogramas."
          actionLabel="Criar primeiro projeto"
          onAction={() => { resetForm(); setDialogOpen(true); }}
        />
      ) : (
        <>
          {/* Search */}
          <div className="relative mb-6 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar projeto ou cliente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Table */}
          <div className="panel">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Projeto</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden sm:table-cell">Cliente</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Status</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden md:table-cell">Etapa Atual</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden md:table-cell">Progresso</th>
                    <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden lg:table-cell">Orçamento</th>
                    <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden lg:table-cell">Prazo</th>
                    <th className="text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((project) => {
                    const client = getClient(project.clientId);
                    const progress = getProjectProgressWithChecklist(project.id);
                    const stages = getProjectStages(project.id);
                    const currentStage = stages.find((s) => s.id === project.currentStageId);

                    return (
                      <tr key={project.id} className="hover:bg-accent/40 transition-colors duration-150">
                        <td className="px-5 py-4">
                          <Link to={`/internal/projects/${project.id}`} className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                            {project.name}
                          </Link>
                        </td>
                        <td className="px-5 py-4 text-sm text-muted-foreground hidden sm:table-cell">{client?.company}</td>
                        <td className="px-5 py-4"><StatusBadge status={project.status} /></td>
                        <td className="px-5 py-4 text-sm text-muted-foreground hidden md:table-cell">{currentStage?.name || '—'}</td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <div className="flex items-center gap-2 w-32">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className={`h-full rounded-full bg-status-${project.status}`} style={{ width: `${progress}%` }} />
                            </div>
                            <span className="font-mono-data text-xs text-muted-foreground w-8 text-right">{progress}%</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right hidden lg:table-cell">
                          <p className="font-mono-data text-sm text-foreground">{formatCurrency(project.budget)}</p>
                          <p className="font-mono-data text-xs text-muted-foreground">gasto: {formatCurrency(project.spent)}</p>
                        </td>
                        <td className="px-5 py-4 text-right font-mono-data text-sm text-muted-foreground hidden lg:table-cell">
                          {new Date(project.deadline).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditDialog(project)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => setDeletingProject(project)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Dialog Criar / Editar Projeto */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setDialogOpen(open); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingProject ? 'Editar Projeto' : 'Novo Projeto'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome do projeto *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Ed. Solar das Artes" />
            </div>
            <div className="space-y-2">
              <Label>Cliente *</Label>
              <div className="flex gap-2">
                <Select value={clientId} onValueChange={setClientId}>
                  <SelectTrigger><SelectValue placeholder="Selecione o cliente" /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name} — {c.company}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="button" variant="outline" size="icon" onClick={() => setCreateClientOpen(true)} title="Nova empresa">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição breve do projeto" rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Endereço</Label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Rua, número — bairro, cidade" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data de início</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Prazo *</Label>
                <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Orçamento (R$)</Label>
                <Input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="cooling">Em espera</SelectItem>
                    <SelectItem value="risk">Em risco</SelectItem>
                    <SelectItem value="paused">Pausado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { resetForm(); setDialogOpen(false); }}>Cancelar</Button>
            <Button onClick={handleSubmit}>{editingProject ? 'Salvar' : 'Criar Projeto'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AlertDialog Excluir */}
      <AlertDialog open={!!deletingProject} onOpenChange={(open) => { if (!open) setDeletingProject(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir projeto</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>"{deletingProject?.name}"</strong>? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <CreateClientDialog open={createClientOpen} onOpenChange={setCreateClientOpen} onCreated={(id) => setClientId(id)} />
    </div>
  );
};

export default InternalProjects;
