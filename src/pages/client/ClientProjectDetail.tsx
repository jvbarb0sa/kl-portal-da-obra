import { useParams, Link } from 'react-router-dom';
import { getProjectDocuments, getProjectCalls, getProjectTimeline, getProjectUpdates } from '@/data/mock';
import { getProjectStages, getStoreProjects } from '@/stores/projectStore';
import { getTeamMember, getTeamMembers } from '@/stores/teamStore';
import { getClient, getStoreClients } from '@/stores/clientStore';
import { useProjectStore, addCall, addComment } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { UpdateTimeline } from '@/components/UpdateTimeline';
import { DocumentList } from '@/components/DocumentList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Calendar, MapPin, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MentionTextarea } from '@/components/MentionTextarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

const ClientProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [comment, setComment] = useState('');
  const { toast } = useToast();
  useProjectStore(); // subscribe to changes
  const project = getStoreProjects().find(p => p.id === id);

  // Call dialog state
  const [callDialogOpen, setCallDialogOpen] = useState(false);
  const [callTitle, setCallTitle] = useState('');
  const [callDate, setCallDate] = useState('');
  const [callTime, setCallTime] = useState('10:00');
  const [callNotes, setCallNotes] = useState('');

  if (!project) {
    return (
      <div className="p-8 text-center text-muted-foreground">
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

  const handleSendComment = () => {
    if (!comment.trim()) return;
    // Find the latest update to attach comment to
    const latestUpdate = projectUpdates.find(u => u.isClientVisible);
    if (latestUpdate) {
      addComment({ updateId: latestUpdate.id, content: comment.trim() });
    }
    toast({ title: 'Comentário enviado', description: 'Sua mensagem foi registrada.' });
    setComment('');
  };

  const handleRequestCall = () => {
    if (!callTitle || !callDate) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Título e data são obrigatórios.', variant: 'destructive' });
      return;
    }
    addCall({
      projectId: project.id,
      title: callTitle,
      date: `${callDate}T${callTime}:00`,
      notes: callNotes || undefined,
    });
    toast({ title: 'Chamada solicitada', description: `"${callTitle}" agendada com sucesso.` });
    setCallTitle(''); setCallDate(''); setCallTime('10:00'); setCallNotes('');
    setCallDialogOpen(false);
  };

  return (
    <div className="p-8">
      {/* Breadcrumb */}
      <Link to="/client/projects" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-6">
        <ArrowLeft className="h-4 w-4" /> Minhas Obras
      </Link>

      {/* Hero */}
      <div className="panel p-6 mb-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-sm text-muted-foreground max-w-2xl">{project.description}</p>
          </div>
          <div className="text-right">
            <p className="text-pipeline-value font-display text-foreground">{progress}%</p>
            <p className="text-xs text-muted-foreground">concluído</p>
          </div>
        </div>

        {/* Stage progress */}
        <StageProgress stages={stages} currentStageId={project.currentStageId} className="mb-6" />

        {/* Meta row */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Etapa Atual</p>
              <p className="text-sm font-medium text-foreground">{currentStage?.name || '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Prazo Final</p>
              <p className="text-sm font-medium text-foreground font-mono-data">
                {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Próxima Etapa</p>
              <p className="text-sm font-medium text-foreground">{nextStage?.name || 'Concluído'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline — PRIMARY BLOCK */}
      <div className="panel p-5 mb-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-5">Atualizações da Obra</h2>
        <UpdateTimeline entries={timeline} />
        {/* Comment form */}
        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-sm font-medium text-foreground mb-2">Deixar um comentário</p>
          <MentionTextarea
            value={comment}
            onChange={setComment}
            members={getTeamMembers()}
            placeholder="Escreva sua dúvida ou use @ para mencionar alguém..."
            rows={3}
            className="mb-3"
          />
          <Button size="sm" disabled={!comment.trim()} onClick={handleSendComment}>Enviar</Button>
        </div>
      </div>

      {/* Secondary tabs */}
      <Tabs defaultValue="documents">
        <TabsList className="mb-6">
          <TabsTrigger value="documents">Documentos ({documents.length})</TabsTrigger>
          <TabsTrigger value="calls">Chamadas ({projectCalls.length})</TabsTrigger>
        </TabsList>

        {/* Documents */}
        <TabsContent value="documents">
          <div className="panel">
            <DocumentList documents={documents} />
          </div>
        </TabsContent>

        {/* Calls */}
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
                        {call.duration && <p className="font-mono-data text-xs text-muted-foreground">{call.duration}min</p>}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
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
