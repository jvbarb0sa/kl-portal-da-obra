import { useParams, Link } from 'react-router-dom';
import { projects, getClient, getProjectStages, getProjectDocuments, getProjectCalls, getProjectTimeline, teamMembers, getTeamMember, clients } from '@/data/mock';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { UpdateTimeline } from '@/components/UpdateTimeline';
import { DocumentList } from '@/components/DocumentList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Calendar, MapPin, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MentionTextarea } from '@/components/MentionTextarea';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState } from 'react';

const ClientProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [comment, setComment] = useState('');
  const project = projects.find(p => p.id === id);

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
  useChecklistStore();
  const progress = getProjectProgressWithChecklist(project.id);
  const currentStage = stages.find(s => s.id === project.currentStageId);
  const nextStage = stages.find(s => s.status === 'pending');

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
            members={teamMembers}
            placeholder="Escreva sua dúvida ou use @ para mencionar alguém..."
            rows={3}
            className="mb-3"
          />
          <Button size="sm" disabled={!comment.trim()}>Enviar</Button>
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
              <Button variant="outline" size="sm">Solicitar Chamada</Button>
            </div>
            <div className="panel divide-y divide-border">
              {projectCalls.length === 0 ? (
                <div className="text-center py-12 text-sm text-muted-foreground">Nenhuma chamada agendada.</div>
              ) : (
                projectCalls.map((call) => {
                  const attendeeNames = call.attendees.map((aid) => {
                    const member = getTeamMember(aid);
                    if (member) return member.name;
                    const cl = clients.find(c => c.id === aid);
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
    </div>
  );
};

export default ClientProjectDetail;
