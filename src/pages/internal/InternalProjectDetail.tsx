import { useParams, Link } from 'react-router-dom';
import { projects, getClient, getProjectStages, getProjectUpdates, getProjectDocuments, getProjectCalls, getProjectCosts, getTeamMember, getProjectProgress } from '@/data/mock';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgress } from '@/components/StageProgress';
import { UpdateTimeline } from '@/components/UpdateTimeline';
import { DocumentList } from '@/components/DocumentList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, MapPin, Calendar, DollarSign, User } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const InternalProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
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
  const updates = getProjectUpdates(project.id);
  const documents = getProjectDocuments(project.id);
  const projectCalls = getProjectCalls(project.id);
  const projectCosts = getProjectCosts(project.id);
  const progress = getProjectProgress(project.id);
  const currentStage = stages.find((s) => s.id === project.currentStageId);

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
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="panel p-4 flex items-center gap-3">
          <User className="h-4 w-4 text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Cliente</p>
            <p className="text-sm font-medium text-foreground truncate">{client?.company}</p>
          </div>
        </div>
        <div className="panel p-4 flex items-center gap-3">
          <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Local</p>
            <p className="text-sm font-medium text-foreground truncate">{project.address || '—'}</p>
          </div>
        </div>
        <div className="panel p-4 flex items-center gap-3">
          <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Prazo</p>
            <p className="text-sm font-medium text-foreground font-mono-data">
              {format(new Date(project.deadline), "dd MMM yyyy", { locale: ptBR })}
            </p>
          </div>
        </div>
        <div className="panel p-4 flex items-center gap-3">
          <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Orçamento</p>
            <p className="text-sm font-medium text-foreground font-mono-data">
              R$ {(project.spent / 1000).toFixed(0)}k / R$ {(project.budget / 1000).toFixed(0)}k
            </p>
          </div>
        </div>
      </div>

      {/* Stage progress */}
      <div className="panel p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Progresso Geral</h2>
          <span className="font-mono-data text-sm text-foreground font-semibold">{progress}%</span>
        </div>
        <StageProgress stages={stages} currentStageId={project.currentStageId} />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="stages">
        <TabsList className="mb-6">
          <TabsTrigger value="stages">Etapas</TabsTrigger>
          <TabsTrigger value="updates">Atualizações ({updates.length})</TabsTrigger>
          <TabsTrigger value="costs">Custos ({projectCosts.length})</TabsTrigger>
          <TabsTrigger value="documents">Documentos ({documents.length})</TabsTrigger>
          <TabsTrigger value="calls">Chamadas ({projectCalls.length})</TabsTrigger>
        </TabsList>

        {/* Stages */}
        <TabsContent value="stages">
          <div className="panel divide-y divide-border">
            {stages.map((stage) => {
              const leader = getTeamMember(stage.leaderId);
              return (
                <div key={stage.id} className="flex items-center px-5 py-4 gap-4">
                  <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0">
                    <span className="font-mono-data text-xs text-muted-foreground">{stage.order}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{stage.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {leader?.name || '—'} · {format(new Date(stage.startDate), 'dd/MM')} → {format(new Date(stage.endDate), 'dd/MM/yy')}
                    </p>
                  </div>
                  <StatusBadge status={stage.status} />
                  <div className="w-24 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${stage.progress}%` }} />
                    </div>
                    <span className="font-mono-data text-xs text-muted-foreground w-8 text-right">{stage.progress}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* Updates */}
        <TabsContent value="updates">
          <div className="panel p-5">
            <UpdateTimeline updates={updates} showVisibility />
          </div>
        </TabsContent>

        {/* Costs */}
        <TabsContent value="costs">
          <div className="panel">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <span className="text-sm text-muted-foreground">Total: </span>
                <span className="font-mono-data text-sm font-semibold text-foreground">
                  R$ {(projectCosts.reduce((s, c) => s + c.amount, 0) / 1000).toFixed(0)}k
                </span>
              </div>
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
                  {projectCosts.map((cost) => (
                    <tr key={cost.id} className="hover:bg-muted/40 transition-colors">
                      <td className="px-5 py-3 text-sm text-foreground">{cost.description}</td>
                      <td className="px-5 py-3"><StatusBadge status={cost.category as any} /></td>
                      <td className="px-5 py-3 text-sm text-muted-foreground">{cost.vendor || '—'}</td>
                      <td className="px-5 py-3"><StatusBadge status={cost.status} /></td>
                      <td className="px-5 py-3 text-right font-mono-data text-sm text-foreground">
                        R$ {cost.amount.toLocaleString('pt-BR')}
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
        </TabsContent>

        {/* Documents */}
        <TabsContent value="documents">
          <div className="panel">
            <DocumentList documents={documents} />
          </div>
        </TabsContent>

        {/* Calls */}
        <TabsContent value="calls">
          <div className="panel divide-y divide-border">
            {projectCalls.map((call) => (
              <div key={call.id} className="flex items-center px-5 py-4 gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{call.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{call.notes || 'Sem notas'}</p>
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
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default InternalProjectDetail;
