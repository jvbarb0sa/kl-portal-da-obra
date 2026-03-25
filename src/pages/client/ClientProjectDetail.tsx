import { useParams, Link } from 'react-router-dom';
import { getProjectDocuments, getProjectCalls, getProjectTimeline, getProjectUpdates, getProjectStages, getStoreProjects } from '@/stores/projectStore';
import { getTeamMember, getTeamMembers } from '@/stores/teamStore';
import { getClient, getStoreClients } from '@/stores/clientStore';
import { useProjectStore } from '@/stores/projectStore';
import { useAddCall, useAddComment } from '@/hooks/useSupabaseMutations';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { OperationalInsight } from '@/components/OperationalInsight';
import { UpdateTimeline } from '@/components/UpdateTimeline';
import { DocumentList } from '@/components/DocumentList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Camera, ShieldCheck, FileDown, Loader2 } from 'lucide-react';
import { ProjectGallery } from '@/components/ProjectGallery';
import { ClientApprovals } from '@/components/ClientApprovals';
import { AttendeeSelector } from '@/components/AttendeeSelector';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MentionTextarea } from '@/components/MentionTextarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

const ClientProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [comment, setComment] = useState('');
  const { toast } = useToast();
  useProjectStore();
  const project = getStoreProjects().find(p => p.id === id);

  const [callDialogOpen, setCallDialogOpen] = useState(false);
  const [callTitle, setCallTitle] = useState('');
  const [callDate, setCallDate] = useState('');
  const [callTime, setCallTime] = useState('10:00');
  const [callNotes, setCallNotes] = useState('');
  const [callAttendees, setCallAttendees] = useState<string[]>([]);
  const [generatingReport, setGeneratingReport] = useState(false);

  async function handleGenerateReport() {
    if (!project) return;
    setGeneratingReport(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-report', {
        body: { projectId: project.id },
      });
      if (error) throw error;
      // Open HTML report in new tab
      const blob = new Blob([data.html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      toast({ title: 'Relatório gerado', description: 'O relatório foi aberto em uma nova aba.' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Erro ao gerar relatório', variant: 'destructive' });
    } finally {
      setGeneratingReport(false);
    }
  }

  if (!project) {
    return (
      <div className="p-6 md:p-8 text-center text-muted-foreground">
        <p>Projeto não encontrado.</p>
        <Link to="/client/projects" className="text-primary hover:underline text-sm mt-2 inline-block">← Voltar</Link>
      </div>
    );
  }

  const client = getClient(project.clientId);
  const stages = getProjectStages(project.id);
  const timeline = getProjectTimeline(project.id).filter(e => e.isClientVisible);
  const documents = getProjectDocuments(project.id);
  const projectCalls = getProjectCalls(project.id);
  const projectUpdates = getProjectUpdates(project.id);
  useChecklistStore();
  const progress = getProjectProgressWithChecklist(project.id);
  const currentStage = stages.find(s => s.id === project.currentStageId);
  const nextStage = stages.find(s => s.status === 'pending');
  const daysLeft = differenceInDays(new Date(project.deadline), new Date());

  const addCommentMutation = useAddComment();
  const addCallMutation = useAddCall();

  const handleSendComment = () => {
    if (!comment.trim()) return;
    const latestUpdate = projectUpdates.find(u => u.isClientVisible);
    if (latestUpdate) {
      addCommentMutation.mutate({ updateId: latestUpdate.id, content: comment.trim() });
    }
    toast({ title: 'Comentário enviado', description: 'Sua mensagem foi registrada.' });
    setComment('');
  };

  const handleRequestCall = () => {
    if (!callTitle || !callDate) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Título e data são obrigatórios.', variant: 'destructive' });
      return;
    }
    addCallMutation.mutate({
      projectId: project.id,
      title: callTitle,
      date: `${callDate}T${callTime}:00`,
      notes: callNotes || undefined,
      attendees: callAttendees,
    });
    toast({ title: 'Chamada solicitada', description: `"${callTitle}" agendada com sucesso.` });
    setCallTitle(''); setCallDate(''); setCallTime('10:00'); setCallNotes(''); setCallAttendees([]);
    setCallDialogOpen(false);
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <Link to="/client/projects" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Minhas Obras
        </Link>
        <Button variant="outline" size="sm" onClick={handleGenerateReport} disabled={generatingReport} className="gap-1.5">
          {generatingReport ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
          Relatório
        </Button>
      </div>

      {/* === MOBILE HERO === */}
      <div className="md:hidden space-y-4 mb-6">
        <div className="panel p-5">
          <div className="flex items-start justify-between mb-1">
            <h1 className="text-[17px] font-bold text-foreground tracking-tight leading-tight flex-1 mr-3">
              {project.name}
            </h1>
            <StatusBadge status={project.status} />
          </div>
          <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{project.description}</p>

          {/* Progress with context */}
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-[12px] text-muted-foreground">
              {stages.filter(s => s.status === 'completed').length} de {stages.length} etapas concluídas
            </span>
            <span className="font-mono-data text-[13px] font-semibold text-foreground">{progress}%</span>
          </div>
          <StageProgress stages={stages} currentStageId={project.currentStageId} className="mb-4" />

          {/* Operational insight */}
          <OperationalInsight stages={stages} progress={progress} project={project} className="mb-4" />

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-[12px]">
            <div>
              <span className="text-muted-foreground/60">Etapa atual</span>
              <p className="text-foreground font-medium mt-0.5">{currentStage?.name || '—'}</p>
            </div>
            <div>
              <span className="text-muted-foreground/60">Prazo restante</span>
              <p className={cn('font-mono-data font-medium mt-0.5',
                daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-foreground'
              )}>
                {daysLeft < 0 ? `${Math.abs(daysLeft)}d atrasado` : `${daysLeft} dias`}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground/60">Entrega prevista</span>
              <p className="font-mono-data text-foreground mt-0.5">
                {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
              </p>
            </div>
            {nextStage && (
              <div>
                <span className="text-muted-foreground/60">Próxima etapa</span>
                <p className="text-foreground font-medium mt-0.5 truncate">{nextStage.name}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* === DESKTOP HERO === */}
      <div className="hidden md:block panel p-6 mb-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-bold text-foreground tracking-tight">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-[13px] text-muted-foreground max-w-2xl">{project.description}</p>
          </div>
          <div className="text-right shrink-0">
            <div className="flex items-baseline gap-1">
              <span className="font-mono-data text-2xl font-bold text-foreground">{progress}</span>
              <span className="text-[13px] font-semibold text-muted-foreground">%</span>
            </div>
            <p className="text-[12px] text-muted-foreground">
              {stages.filter(s => s.status === 'completed').length} de {stages.length} etapas
            </p>
          </div>
        </div>

        <StageProgress stages={stages} currentStageId={project.currentStageId} className="mb-5" />

        {/* Operational insight */}
        <OperationalInsight stages={stages} progress={progress} project={project} className="mb-5" />

        {/* Info grid — no icons, no separators */}
        <div className="grid grid-cols-4 gap-6 text-[12px]">
          <div>
            <span className="text-muted-foreground/60">Etapa atual</span>
            <p className="text-[13px] font-medium text-foreground mt-0.5">{currentStage?.name || '—'}</p>
          </div>
          <div>
            <span className="text-muted-foreground/60">Entrega prevista</span>
            <p className="text-[13px] font-mono-data text-foreground mt-0.5">
              {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground/60">Próxima etapa</span>
            <p className="text-[13px] font-medium text-foreground mt-0.5">{nextStage?.name || 'Concluído'}</p>
          </div>
          <div>
            <span className="text-muted-foreground/60">Prazo restante</span>
            <p className={cn('text-[13px] font-mono-data font-medium mt-0.5',
              daysLeft < 0 ? 'text-destructive' : daysLeft < 30 ? 'text-status-warning' : 'text-foreground'
            )}>
              {daysLeft < 0 ? `${Math.abs(daysLeft)}d atrasado` : `${daysLeft} dias`}
            </p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="panel p-4 md:p-5 mb-4 md:mb-8">
        <h2 className="text-[13px] font-semibold text-foreground mb-4 md:mb-5">Atualizações</h2>
        <UpdateTimeline entries={timeline} />
        <div className="mt-4 md:mt-6 pt-4 border-t border-border">
          <p className="text-sm font-medium text-foreground mb-2">Comentário</p>
          <MentionTextarea
            value={comment}
            onChange={setComment}
            members={getTeamMembers()}
            placeholder="Escreva sua dúvida ou use @ para mencionar..."
            rows={3}
            className="mb-3"
          />
          <Button size="sm" disabled={!comment.trim()} onClick={handleSendComment}>Enviar</Button>
        </div>
      </div>

      {/* Secondary tabs */}
      <Tabs defaultValue="documents">
        <TabsList className="mb-4 md:mb-6 w-full md:w-auto">
          <TabsTrigger value="gallery" className="flex-1 md:flex-initial gap-1.5"><Camera className="h-3.5 w-3.5" />Galeria</TabsTrigger>
          <TabsTrigger value="documents" className="flex-1 md:flex-initial">Documentos ({documents.length})</TabsTrigger>
          <TabsTrigger value="calls" className="flex-1 md:flex-initial">Chamadas ({projectCalls.length})</TabsTrigger>
          <TabsTrigger value="approvals" className="flex-1 md:flex-initial gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />Aprovações</TabsTrigger>
        </TabsList>

        <TabsContent value="gallery">
          <div className="panel p-4 md:p-5">
            <ProjectGallery projectId={project.id} />
          </div>
        </TabsContent>

        <TabsContent value="documents">
          <div className="panel">
            <DocumentList documents={documents} />
          </div>
        </TabsContent>

        <TabsContent value="calls">
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setCallDialogOpen(true)}>Solicitar Chamada</Button>
            </div>
            <div className="panel divide-y divide-border">
              {projectCalls.length === 0 ? (
                <div className="text-center py-12 text-sm text-muted-foreground">Nenhuma chamada agendada.</div>
              ) : (
                projectCalls.map((call) => {
                  const attendeeNames = call.attendees.map((aid) => {
                    const member = getTeamMember(aid);
                    if (member) return member.name;
                    const cl = getStoreClients().find(c => c.id === aid);
                    return cl?.name || aid;
                  });

                  return (
                    <div key={call.id} className="flex items-center px-4 md:px-5 py-3 md:py-4 gap-3 md:gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{call.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{call.notes || 'Sem notas'}</p>
                      </div>
                      <StatusBadge status={call.status} />
                      <div className="text-right shrink-0">
                        <p className="font-mono-data text-sm text-foreground">
                          {format(new Date(call.date), "dd MMM", { locale: ptBR })}
                        </p>
                        {call.duration && <p className="font-mono-data text-xs text-muted-foreground">{call.duration}min</p>}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="approvals">
          <div className="panel p-4 md:p-5">
            <ClientApprovals projectId={project.id} />
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog Solicitar Chamada */}
      <Dialog open={callDialogOpen} onOpenChange={setCallDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Solicitar Chamada</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Título *</Label>
              <Input value={callTitle} onChange={(e) => setCallTitle(e.target.value)} placeholder="Ex: Dúvida sobre acabamento" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data *</Label>
                <Input type="date" value={callDate} onChange={(e) => setCallDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Horário</Label>
                <Input type="time" value={callTime} onChange={(e) => setCallTime(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Pauta / Notas</Label>
              <Textarea value={callNotes} onChange={(e) => setCallNotes(e.target.value)} placeholder="Tópicos a discutir..." rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Participantes</Label>
              <AttendeeSelector selected={callAttendees} onChange={setCallAttendees} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCallDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleRequestCall}>Solicitar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientProjectDetail;
