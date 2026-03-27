import { useParams, Link } from 'react-router-dom';
import { formatCurrency } from '@/lib/utils';
import { EditStageDialog } from '@/components/EditStageDialog';
import { getProjectStages, getProjectCalls, getProjectCosts, getProjectTimeline, getProjectSpent } from '@/stores/projectStore';
import { useTeamStore, getTeamMember, getTeamMembers } from '@/stores/teamStore';
import { getClient, getStoreClients } from '@/stores/clientStore';
import { useProjectStore } from '@/stores/projectStore';
import { useAddDocument, useAddStage, useAddCall, useAddCost, useUpdateStage } from '@/hooks/useSupabaseMutations';
import { AddDocumentDialog } from '@/components/AddDocumentDialog';
import { useAddChecklistItem, useDeleteChecklistItem } from '@/hooks/useChecklistMutations';
import { useChecklistStore, getProjectProgressWithChecklist, getStageProgressWithChecklist, toggleChecklistItem, getChecklistItemState } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { EditCostDialog } from '@/components/EditCostDialog';
import { CostStatusSelect } from '@/components/CostStatusSelect';
import { StageStatusSelect } from '@/components/StageStatusSelect';
import { StageProgress } from '@/components/StageProgress';
import { UpdateTimeline } from '@/components/UpdateTimeline';
import { DocumentList } from '@/components/DocumentList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, MapPin, Calendar, DollarSign, User, Target, ChevronDown, Upload, FileText, Image as ImageIcon, Plus, Phone, X, Camera, ShieldCheck, Pencil, ArrowUp, ArrowDown } from 'lucide-react';
import { PhotoUploadSection } from '@/components/PhotoUploadSection';
import { ApprovalRequestSection } from '@/components/ApprovalRequestSection';
import { AttendeeSelector } from '@/components/AttendeeSelector';
import { Checkbox } from '@/components/ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useState, useRef } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { DocumentType, CostCategory, CostStatus } from '@/types';
import { Textarea } from '@/components/ui/textarea';

const InternalProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { projects, documents: allDocuments } = useProjectStore();
  useChecklistStore();
  const { toast } = useToast();
  const addDocumentMutation = useAddDocument();
  const addStageMutation = useAddStage();
  const addCallMutation = useAddCall();
  const addCostMutation = useAddCost();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadName, setUploadName] = useState('');
  const [uploadType, setUploadType] = useState<DocumentType>('technical');
  const fileRef = useRef<HTMLInputElement>(null);

  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        <p>Projeto não encontrado.</p>
        <Link to="/internal/projects" className="text-primary hover:underline text-sm mt-2 inline-block">
          ← Voltar aos projetos
        </Link>
      </div>
    );
  }

  const client = getClient(project.clientId);
  const stages = getProjectStages(project.id);
  const documents = allDocuments.filter(d => d.projectId === project.id);
  const projectCalls = getProjectCalls(project.id);
  const projectCosts = getProjectCosts(project.id);
  const progress = getProjectProgressWithChecklist(project.id);
  const timeline = getProjectTimeline(project.id);
  const currentStage = stages.find((s) => s.id === project.currentStageId);
  const nextStage = stages.find((s) => s.status === 'pending');

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadFile(f);
    setUploadName(f.name);
    setUploadPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : null);
  }

  function handleUploadSubmit() {
    if (!uploadFile || !uploadName) return;
    addDocumentMutation.mutate({ projectId: project.id, name: uploadName, type: uploadType, file: uploadFile });
    toast({ title: 'Documento enviado', description: uploadName });
    resetUpload();
  }

  function resetUpload() {
    setUploadFile(null);
    setUploadPreview(null);
    setUploadName('');
    setUploadType('technical');
    setUploadOpen(false);
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <Link to="/internal/projects" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4">
          <ArrowLeft className="h-4 w-4" /> Projetos
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-sm text-muted-foreground">{project.description}</p>
          </div>
        </div>
      </div>

      {/* Meta cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <MetaCard icon={User} label="Cliente" value={client?.company || '-'} subtitle={client?.cnpj} />
        <MetaCard icon={MapPin} label="Local" value={project.address || '-'} />
        <MetaCard icon={Target} label="Etapa Atual" value={currentStage?.name || '-'} />
        <MetaCard icon={Calendar} label="Prazo" value={format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })} mono />
        <BudgetCard spent={getProjectSpent(project.id)} budget={project.budget} />
      </div>

      {/* Stage progress */}
      <div className="panel p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Progresso Geral</h2>
            {nextStage && (
              <span className="text-xs text-muted-foreground">
                Próxima: <span className="text-foreground font-medium">{nextStage.name}</span>
              </span>
            )}
          </div>
          <span className="font-mono-data text-sm text-foreground font-semibold">{progress}%</span>
        </div>
        <StageProgress stages={stages} currentStageId={project.currentStageId} />
      </div>

      {/* Timeline, PRIMARY BLOCK */}
      <div className="panel p-5 mb-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-5">Timeline do Projeto</h2>
        <UpdateTimeline entries={timeline} showVisibility />
      </div>

      {/* Secondary tabs */}
      <Tabs defaultValue="stages">
        <TabsList className="mb-6">
          <TabsTrigger value="stages">Etapas</TabsTrigger>
          <TabsTrigger value="costs">Custos ({projectCosts.length})</TabsTrigger>
          <TabsTrigger value="documents">Documentos ({documents.length})</TabsTrigger>
          <TabsTrigger value="calls">Chamadas ({projectCalls.length})</TabsTrigger>
          <TabsTrigger value="photos" className="gap-1.5"><Camera className="h-3.5 w-3.5" />Fotos</TabsTrigger>
          <TabsTrigger value="approvals" className="gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />Aprovações</TabsTrigger>
        </TabsList>

        <TabsContent value="stages">
          <StagesTab stages={stages} projectId={project.id} />
        </TabsContent>

        <TabsContent value="costs">
          <CostsTab costs={projectCosts} projectId={project.id} />
        </TabsContent>

        <TabsContent value="documents">
          <div className="panel">
            <div className="px-5 py-3 border-b border-border flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{documents.length} documentos</span>
              <Button size="sm" onClick={() => setUploadOpen(true)}>
                <Upload className="h-4 w-4 mr-1.5" /> Enviar Documento
              </Button>
            </div>
            <DocumentList documents={documents} />
          </div>
        </TabsContent>

        <TabsContent value="calls">
          <CallsTab calls={projectCalls} projectId={project.id} />
        </TabsContent>

        <TabsContent value="photos">
          <div className="panel p-5">
            <PhotoUploadSection projectId={project.id} />
          </div>
        </TabsContent>

        <TabsContent value="approvals">
          <div className="panel p-5">
            <ApprovalRequestSection projectId={project.id} />
          </div>
        </TabsContent>
      </Tabs>

      {/* Upload Dialog */}
      <Dialog open={uploadOpen} onOpenChange={(open) => { if (!open) resetUpload(); setUploadOpen(open); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enviar Documento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div
              className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              <input ref={fileRef} type="file" className="hidden" onChange={handleFileChange} />
              {uploadPreview ? (
                <img src={uploadPreview} alt="Preview" className="mx-auto h-24 rounded-md object-cover mb-2" />
              ) : uploadFile ? (
                <div className="flex flex-col items-center gap-2">
                  <FileText className="h-10 w-10 text-muted-foreground" />
                  <span className="text-sm text-foreground">{uploadFile.name}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Clique para selecionar um arquivo</span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Nome do documento</Label>
              <Input value={uploadName} onChange={(e) => setUploadName(e.target.value)} placeholder="Nome do arquivo" />
            </div>
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={uploadType} onValueChange={(v) => setUploadType(v as DocumentType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="technical">Técnico</SelectItem>
                  <SelectItem value="contract">Contrato</SelectItem>
                  <SelectItem value="report">Relatório</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetUpload}>Cancelar</Button>
            <Button onClick={handleUploadSubmit} disabled={!uploadFile || !uploadName}>Enviar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

function MetaCard({ icon: Icon, label, value, subtitle, mono }: { icon: typeof User; label: string; value: string; subtitle?: string; mono?: boolean }) {
  return (
    <div className="panel p-4 flex items-center gap-3">
      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`text-sm font-medium text-foreground truncate ${mono ? 'font-mono-data' : ''}`}>{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground font-mono-data truncate">{subtitle}</p>}
      </div>
    </div>
  );
}

function BudgetCard({ spent, budget }: { spent: number; budget: number }) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const overBudget = spent > budget;
  const tone = overBudget ? 'text-destructive' : pct > 80 ? 'text-amber-600 dark:text-amber-400' : pct > 50 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400';
  const barColor = overBudget ? 'bg-destructive' : pct > 80 ? 'bg-amber-500' : pct > 50 ? 'bg-amber-400' : 'bg-emerald-500';

  return (
    <div className="panel p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
        <p className="text-xs text-muted-foreground">Orçamento</p>
      </div>
      <p className="font-mono-data text-sm font-medium text-foreground">
        {formatCurrency(spent)} <span className="text-muted-foreground/60 font-normal">/ {formatCurrency(budget)}</span>
      </p>
      <div className="w-full h-[7px] rounded-full bg-muted/60 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className={`text-[11px] font-mono-data font-semibold ${tone}`}>
        {overBudget
          ? `Excedido em ${formatCurrency(spent - budget)}`
          : spent === 0
            ? 'Sem custos registrados'
            : `${Math.round(pct)}% consumido`}
      </p>
    </div>
  );
}

function StagesTab({ stages, projectId }: { stages: import('@/types').Stage[]; projectId: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [leaderId, setLeaderId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { toast } = useToast();
  const addStageMutation = useAddStage();

  const teamMembers = getTeamMembers();

  function handleSubmit() {
    if (!name || !leaderId || !startDate || !endDate) return;
    const existing = stages.length;
    addStageMutation.mutate(
      { projectId, name, leaderId, startDate, endDate, order: existing + 1 },
      {
        onSuccess: () => {
          setName(''); setLeaderId(''); setStartDate(''); setEndDate('');
          setOpen(false);
        },
      }
    );
  }

  return (
    <>
      <div className="panel divide-y divide-border">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{stages.length} etapas</span>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" /> Nova Etapa
          </Button>
        </div>
        {stages.map((stage) => <StageRow key={stage.id} stage={stage} allStages={stages} />)}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nova Etapa</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome da etapa</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Fundação" />
            </div>
            <div className="space-y-2">
              <Label>Responsável</Label>
              <Select value={leaderId} onValueChange={setLeaderId}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {teamMembers.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">Adicione membros na página de Equipe primeiro.</div>
                  ) : (
                    teamMembers.map((m) => (
                      <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data início</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Data fim</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={!name || !leaderId || !startDate || !endDate}>Criar Etapa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function StageRow({ stage, allStages }: { stage: import('@/types').Stage; allStages: import('@/types').Stage[] }) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [newItemLabel, setNewItemLabel] = useState('');
  const addChecklistItem = useAddChecklistItem();
  const updateStageMutation = useUpdateStage();
  const leader = getTeamMember(stage.leaderId);
  const hasChecklist = stage.checklist && stage.checklist.length > 0;
  const resolvedChecklist = stage.checklist?.map(i => ({
    ...i,
    completed: getChecklistItemState(i.id, i.completed),
  }));
  const completedCount = resolvedChecklist?.filter(i => i.completed).length ?? 0;
  const totalCount = resolvedChecklist?.length ?? 0;
  const stageProgress = getStageProgressWithChecklist(stage);

  const sorted = [...allStages].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex(s => s.id === stage.id);
  const canMoveUp = idx > 0;
  const canMoveDown = idx < sorted.length - 1;

  function handleReorder(direction: 'up' | 'down') {
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    const other = sorted[swapIdx];
    if (!other) return;
    updateStageMutation.mutate({ id: stage.id, order: other.order });
    updateStageMutation.mutate({ id: other.id, order: stage.order });
  }

  function handleAddItem() {
    const label = newItemLabel.trim();
    if (!label) return;
    addChecklistItem.mutate({ stageId: stage.id, label, order: (stage.checklist?.length ?? 0) + 1 });
    setNewItemLabel('');
  }

  const rowContent = (
    <div className="flex items-center px-5 py-4 gap-4 cursor-pointer hover:bg-muted/40 transition-colors">
      <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0">
        <span className="font-mono-data text-xs text-muted-foreground">{stage.order}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">{stage.name}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {leader?.name || '-'} · {format(new Date(stage.startDate), 'dd/MM')} → {format(new Date(stage.endDate), 'dd/MM/yy')}
        </p>
      </div>
      {hasChecklist && (
        <span className="font-mono-data text-xs text-muted-foreground">{completedCount}/{totalCount} itens</span>
      )}
      <StageStatusSelect stageId={stage.id} currentStatus={stage.status} />
      <div className="w-24 flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${stageProgress}%` }} />
        </div>
        <span className="font-mono-data text-xs text-muted-foreground w-8 text-right">{stageProgress}%</span>
      </div>
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          className="p-1 rounded hover:bg-muted transition-colors disabled:opacity-30"
          disabled={!canMoveUp}
          onClick={(e) => { e.stopPropagation(); handleReorder('up'); }}
          title="Mover para cima"
        >
          <ArrowUp className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        <button
          className="p-1 rounded hover:bg-muted transition-colors disabled:opacity-30"
          disabled={!canMoveDown}
          onClick={(e) => { e.stopPropagation(); handleReorder('down'); }}
          title="Mover para baixo"
        >
          <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        <button
          className="p-1 rounded hover:bg-muted transition-colors"
          onClick={(e) => { e.stopPropagation(); setEditOpen(true); }}
          title="Editar etapa"
        >
          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </div>
      <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
    </div>
  );

  return (
    <>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>{rowContent}</CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-5 pb-4 pl-[4.25rem] space-y-2">
            {stage.checklist?.map((item) => (
              <ChecklistItemRow key={item.id} item={item} stage={stage} />
            ))}
            <div className="flex items-center gap-2 pt-1">
              <Plus className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <input
                className="text-xs bg-transparent border-none outline-none placeholder:text-muted-foreground/50 text-foreground flex-1"
                placeholder="Novo item... (Enter para adicionar)"
                value={newItemLabel}
                onChange={(e) => setNewItemLabel(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAddItem(); }}
              />
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
      <EditStageDialog stage={stage} open={editOpen} onOpenChange={setEditOpen} />
    </>
  );
}

function ChecklistItemRow({ item, stage }: { item: import('@/types').ChecklistItem; stage: import('@/types').Stage }) {
  const checked = getChecklistItemState(item.id, item.completed);
  const deleteChecklistItem = useDeleteChecklistItem();
  return (
    <div className="group flex items-center gap-2.5">
      <label className="flex items-center gap-2.5 cursor-pointer flex-1" onClick={(e) => { e.preventDefault(); toggleChecklistItem(item.id, item.completed, stage); }}>
        <Checkbox checked={checked} className="h-3.5 w-3.5" />
        <span className={`text-xs ${checked ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
          {item.label}
        </span>
      </label>
      <button
        className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-destructive/10"
        onClick={() => deleteChecklistItem.mutate(item.id)}
      >
        <X className="h-3 w-3 text-destructive" />
      </button>
    </div>
  );
}

function CostsTab({ costs, projectId }: { costs: import('@/types').Cost[]; projectId: string }) {
  const [open, setOpen] = useState(false);
  const [editCost, setEditCost] = useState<import('@/types').Cost | null>(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CostCategory>('material');
  const [vendor, setVendor] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<CostStatus>('pending');
  const { toast } = useToast();
  const addCostMutation = useAddCost();
  

  function handleSubmit() {
    if (!description || !amount || !date) return;
    addCostMutation.mutate({ projectId, description, amount: Number(amount) / 100, category, date, status, vendor: vendor || undefined });
    toast({ title: 'Custo registrado', description });
    setDescription(''); setAmount(''); setCategory('material'); setVendor(''); setDate(''); setStatus('pending');
    setOpen(false);
  }

  return (
    <>
      <div className="panel">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <span className="text-sm text-muted-foreground">Total: </span>
            <span className="font-mono-data text-sm font-semibold text-foreground">
              {formatCurrency(costs.reduce((s, c) => s + c.amount, 0))}
            </span>
          </div>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" /> Novo Custo
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Descrição</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Categoria</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Fornecedor</th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Status</th>
                <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Valor</th>
                <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {costs.map((cost) => (
                <tr key={cost.id} className="hover:bg-muted/40 transition-colors cursor-pointer" onClick={() => setEditCost(cost)}>
                  <td className="px-5 py-3 text-sm text-foreground">{cost.description}</td>
                  <td className="px-5 py-3"><StatusBadge status={cost.category as any} /></td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{cost.vendor || '-'}</td>
                  <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                    <CostStatusSelect costId={cost.id} currentStatus={cost.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-mono-data text-sm text-foreground">
                    {formatCurrency(cost.amount)}
                  </td>
                  <td className="px-5 py-3 text-right font-mono-data text-sm text-muted-foreground">
                    {format(new Date(cost.date), 'dd/MM/yy')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Custo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Blocos cerâmicos, lote 4" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Valor (R$)</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={amount ? formatCurrency(Number(amount) / 100) : ''}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, '');
                    setAmount(raw);
                  }}
                  placeholder="R$ 0,00"
                />
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as CostCategory)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="material">Material</SelectItem>
                    <SelectItem value="labor">Mão de obra</SelectItem>
                    <SelectItem value="equipment">Equipamento</SelectItem>
                    <SelectItem value="subcontract">Subcontrato</SelectItem>
                    <SelectItem value="other">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Fornecedor (opcional)</Label>
              <Input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Ex: Cerâmica São Paulo" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as CostStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="approved">Aprovado</SelectItem>
                    <SelectItem value="paid">Pago</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={!description || !amount || !date}>Registrar Custo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <EditCostDialog cost={editCost} open={!!editCost} onOpenChange={(o) => !o && setEditCost(null)} />
    </>
  );
}

function CallsTab({ calls, projectId }: { calls: import('@/types').Call[]; projectId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [selectedAttendees, setSelectedAttendees] = useState<string[]>([]);
  const { toast } = useToast();
  const addCallMutation = useAddCall();

  function handleSubmit() {
    if (!title || !date) return;
    addCallMutation.mutate({ projectId, title, date: `${date}T${time}:00`, notes: notes || undefined, attendees: selectedAttendees });
    toast({ title: 'Chamada agendada', description: title });
    setTitle(''); setDate(''); setTime('10:00'); setNotes(''); setSelectedAttendees([]);
    setOpen(false);
  }

  return (
    <>
      <div className="panel divide-y divide-border">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{calls.length} chamadas</span>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Phone className="h-4 w-4 mr-1.5" /> Agendar Chamada
          </Button>
        </div>
        {calls.length === 0 ? (
          <div className="text-center py-12 text-sm text-muted-foreground">Nenhuma chamada registrada.</div>
        ) : (
          calls.map((call) => {
            const attendeeNames = call.attendees.map((id) => {
              const member = getTeamMember(id);
              if (member) return member.name;
              const cl = getStoreClients().find((c: any) => c.id === id);
              return cl?.name || id;
            });

            return (
              <div key={call.id} className="flex items-center px-5 py-4 gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{call.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{call.notes || 'Sem notas'}</p>
                  <p className="text-xs text-muted-foreground mt-1">{attendeeNames.join(', ')}</p>
                </div>
                <StatusBadge status={call.status} />
                <div className="text-right">
                  <p className="font-mono-data text-sm text-foreground">
                    {format(new Date(call.date), "dd MMM", { locale: ptBR })}
                  </p>
                  {call.duration && (
                    <p className="font-mono-data text-xs text-muted-foreground">{call.duration}min</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Agendar Chamada</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Título</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Alinhamento mensal" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Horário</Label>
                <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notas (opcional)</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pauta ou observações..." rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Participantes</Label>
              <AttendeeSelector selected={selectedAttendees} onChange={setSelectedAttendees} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={!title || !date}>Agendar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default InternalProjectDetail;
