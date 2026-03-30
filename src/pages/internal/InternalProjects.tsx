import { getProjectStages, getProjectSpent } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { formatCurrency } from '@/lib/utils';
import { useClientStore } from '@/stores/clientStore';
import { useProjectStore } from '@/stores/projectStore';
import { useUpdateProject, useDeleteProject } from '@/hooks/useSupabaseMutations';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { CreateProjectWizard } from '@/components/CreateProjectWizard';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Project } from '@/types';
import { PageHero } from '@/components/PageHero';
import { MoreHorizontal, LayoutGrid, Search, Pencil, Plus, Trash2 } from 'lucide-react';

const InternalProjects = () => {
  useChecklistStore();
  const { projects } = useProjectStore();
  const { clients } = useClientStore();
  const { toast } = useToast();
  const updateProjectMutation = useUpdateProject();
  const deleteProjectMutation = useDeleteProject();
  const isMobile = useIsMobile();
  const [search, setSearch] = useState('');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  // Edit form state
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
    setEditDialogOpen(true);
  };

  const handleEditSubmit = () => {
    if (!editingProject || !name || !clientId || !deadline) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Nome, cliente e prazo são obrigatórios.', variant: 'destructive' });
      return;
    }
    updateProjectMutation.mutate({
      id: editingProject.id,
      name, clientId, description, address,
      startDate: startDate || editingProject.startDate,
      deadline, budget: Number(budget) || 0,
      status: status as Project['status'],
    });
    toast({ title: 'Projeto atualizado', description: `"${name}" foi atualizado com sucesso.` });
    resetForm();
    setEditDialogOpen(false);
  };

  const handleDelete = () => {
    if (!deletingProject) return;
    deleteProjectMutation.mutate(deletingProject.id, {
      onSuccess: () => {
        toast({ title: 'Projeto excluído', description: `"${deletingProject.name}" foi removido.` });
        setDeletingProject(null);
      },
    });
  };

  return (
    <div className="p-5 md:p-7 space-y-6">
      <PageHero title="Projetos" subtitle={`${projects.length} projetos cadastrados`}>
        <Button className="gap-2" size={isMobile ? 'sm' : 'default'} onClick={() => setWizardOpen(true)}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Novo Projeto</span>
          <span className="sm:hidden">Novo</span>
        </Button>
      </PageHero>

      {projects.length === 0 ? (
        <div className="py-12">
          <p className="text-[15px] text-muted-foreground mb-4">Nenhum projeto cadastrado ainda.</p>
          <Button onClick={() => setWizardOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Criar primeiro projeto
          </Button>
        </div>
      ) : (
        <>
          {/* MagnifyingGlass */}
          <div className="relative mb-5 md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar projeto ou cliente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-[34px] text-[13px]"
            />
          </div>

          {/* Mobile: Card list */}
          <div className="md:hidden space-y-3">
            {filtered.map((project) => {
              const client = getClient(project.clientId);
              const progress = getProjectProgressWithChecklist(project.id);
              const stages = getProjectStages(project.id);
              const currentStage = stages.find((s) => s.id === project.currentStageId);

              return (
                <div key={project.id} className="panel overflow-hidden relative">
                  <Link
                    to={`/internal/projects/${project.id}`}
                    className="block p-4 active:bg-accent/40 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-foreground truncate">{project.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{client?.company}</p>
                      </div>
                      <StatusBadge status={project.status} />
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full rounded-full bg-status-${project.status}`} style={{ width: `${progress}%` }} />
                      </div>
                      <span className="font-mono-data text-xs text-muted-foreground w-8 text-right">{progress}%</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-mono-data">{format(new Date(project.deadline), 'dd/MM/yy')}</span>
                      {currentStage && <span>{currentStage.name}</span>}
                      <span className="font-mono-data font-medium text-foreground">{formatCurrency(project.budget)}</span>
                    </div>
                  </Link>
                  <div className="absolute top-3 right-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                         <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/internal/projects/${project.id}`}>
                            <LayoutGrid className="h-4 w-4 mr-2" /> Ver projeto
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(project)}>
                          <Pencil className="h-4 w-4 mr-2" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeletingProject(project)}>
                          <Trash2 className="h-4 w-4 mr-2" /> Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop: Table */}
          <div className="panel hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left px-4 py-2.5">Projeto</th>
                    <th className="text-left px-4 py-2.5">Cliente</th>
                    <th className="text-left px-4 py-2.5">Status</th>
                    <th className="text-left px-4 py-2.5">Etapa Atual</th>
                    <th className="text-left px-4 py-2.5">Progresso</th>
                    <th className="text-right px-4 py-2.5 hidden lg:table-cell">Orçamento</th>
                    <th className="text-right px-4 py-2.5 hidden lg:table-cell">Prazo</th>
                    <th className="w-12 px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((project) => {
                    const client = getClient(project.clientId);
                    const progress = getProjectProgressWithChecklist(project.id);
                    const stages = getProjectStages(project.id);
                    const currentStage = stages.find((s) => s.id === project.currentStageId);

                    return (
                      <tr key={project.id}>
                        <td className="px-4 py-3">
                          <Link to={`/internal/projects/${project.id}`} className="text-[14px] font-semibold text-foreground hover:text-primary transition-colors">
                            {project.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-[13px] text-muted-foreground">{client?.company}</td>
                        <td className="px-4 py-3"><StatusBadge status={project.status} /></td>
                        <td className="px-4 py-3 text-[13px] text-muted-foreground">
                          {currentStage?.name ? (
                            <span>{currentStage.name}</span>
                          ) : (
                            <span className="text-muted-foreground/50">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-mono-data text-[13px] font-medium ${progress >= 70 ? 'text-emerald-600 dark:text-emerald-400' : progress < 30 ? 'text-destructive' : 'text-muted-foreground'}`}>{progress}%</span>
                        </td>
                        <td className="px-4 py-3 text-right hidden lg:table-cell">
                          <p className="font-mono-data text-[13px] text-foreground">{formatCurrency(project.budget)}</p>
                          <p className={`font-mono-data text-[11px] ${getProjectSpent(project.id) > project.budget ? 'text-destructive' : 'text-muted-foreground'}`}>{formatCurrency(getProjectSpent(project.id))}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono-data text-[13px] text-muted-foreground hidden lg:table-cell">
                          {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                             <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link to={`/internal/projects/${project.id}`}>
                                  <LayoutGrid className="h-4 w-4 mr-2" />
                                  Ver projeto
                                </Link>
                              </DropdownMenuItem>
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

      {/* Wizard de criação */}
      <CreateProjectWizard open={wizardOpen} onOpenChange={setWizardOpen} clients={clients} existingProjects={projects} />

      {/* Dialog Editar Projeto */}
      <Dialog open={editDialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setEditDialogOpen(open); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Projeto</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome do projeto *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Ed. Solar das Artes" />
            </div>
            <div className="space-y-2">
              <Label>Cliente *</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger><SelectValue placeholder="Selecione o cliente" /></SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}, {c.company}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição breve do projeto" rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Endereço</Label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Rua, número, bairro, cidade" />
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
                <Label>Orçamento</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={budget ? formatCurrency(Number(budget)) : ''}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, '');
                    setBudget(raw);
                  }}
                  placeholder="R$ 0,00"
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Em andamento</SelectItem>
                    <SelectItem value="cooling">Aguardando</SelectItem>
                    <SelectItem value="risk">Atenção necessária</SelectItem>
                    <SelectItem value="paused">Pausado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { resetForm(); setEditDialogOpen(false); }}>Cancelar</Button>
            <Button onClick={handleEditSubmit} disabled={updateProjectMutation.isPending}>
              {updateProjectMutation.isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Alert de exclusão */}
      <AlertDialog open={!!deletingProject} onOpenChange={(open) => { if (!open) { setDeletingProject(null); setDeleteConfirmName(''); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir projeto?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <span className="block">Esta ação não pode ser desfeita. Todos os dados associados (etapas, custos, documentos) serão removidos permanentemente.</span>
              <span className="block text-sm">Para confirmar, digite <span className="font-semibold text-foreground">"{deletingProject?.name}"</span> abaixo:</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={deleteConfirmName}
            onChange={(e) => setDeleteConfirmName(e.target.value)}
            placeholder="Digite o nome do projeto"
            className="mt-1"
            autoFocus
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmName('')}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteProjectMutation.isPending || deleteConfirmName !== deletingProject?.name}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 disabled:opacity-40"
            >
              {deleteProjectMutation.isPending ? 'Excluindo...' : 'Excluir permanentemente'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default InternalProjects;
