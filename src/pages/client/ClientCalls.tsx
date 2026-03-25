import { useProjectStore } from '@/stores/projectStore';
import { useAddCall } from '@/hooks/useSupabaseMutations';
import { StatusBadge } from '@/components/StatusBadge';
import { AttendeeSelector } from '@/components/AttendeeSelector';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Phone, Plus, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

const ClientCalls = () => {
  const { calls, projects } = useProjectStore();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [selectedAttendees, setSelectedAttendees] = useState<string[]>([]);

  // RLS already scopes projects to accessible ones
  const clientProjects = projects;
  const clientProjectIds = clientProjects.map(p => p.id);
  const clientCalls = calls.filter(c => clientProjectIds.includes(c.projectId));
  const scheduled = clientCalls.filter(c => c.status === 'scheduled');
  const past = clientCalls.filter(c => c.status !== 'scheduled');

  const resetForm = () => { setTitle(''); setProjectId(''); setDate(''); setTime('10:00'); setNotes(''); setSelectedAttendees([]); };

  const addCallMutation = useAddCall();

  const handleSubmit = () => {
    if (!title || !projectId || !date) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Título, projeto e data são obrigatórios.', variant: 'destructive' });
      return;
    }
    addCallMutation.mutate({ projectId, title, date: `${date}T${time}:00`, notes: notes || undefined, attendees: selectedAttendees }, {
      onSuccess: () => {
        toast({ title: 'Chamada solicitada', description: `"${title}" agendada com sucesso.` });
        resetForm(); setDialogOpen(false);
      },
    });
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Chamadas</h1>
          <p className="text-sm text-muted-foreground mt-1">Reuniões e acompanhamentos</p>
        </div>
        <Button className="gap-2" size="sm" onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Solicitar Chamada</span>
          <span className="sm:hidden">Solicitar</span>
        </Button>
      </div>

      {/* Scheduled */}
      {scheduled.length > 0 && (
        <div className="mb-6 md:mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 md:mb-4">Agendadas</h2>
          <div className="space-y-3 md:space-y-0">
            {/* Mobile: Cards */}
            <div className="md:hidden space-y-3">
              {scheduled.map((call) => {
                const project = clientProjects.find(p => p.id === call.projectId);
                return (
                  <div key={call.id} className="panel p-4">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                        <Phone className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{call.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{project?.name}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <span className="font-mono-data font-medium text-foreground">
                            {format(new Date(call.date), "dd MMM yyyy", { locale: ptBR })}
                          </span>
                          <span className="font-mono-data">{format(new Date(call.date), "HH:mm")}</span>
                        </div>
                        {call.notes && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{call.notes}</p>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Desktop: List */}
            <div className="hidden md:block panel divide-y divide-border">
              {scheduled.map((call) => {
                const project = clientProjects.find(p => p.id === call.projectId);
                return (
                  <div key={call.id} className="flex items-center px-5 py-4 gap-4">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                      <Phone className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{call.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {project?.name} · {call.notes || 'Sem pauta definida'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono-data text-sm text-foreground">
                        {format(new Date(call.date), "dd MMM yyyy", { locale: ptBR })}
                      </p>
                      <p className="font-mono-data text-xs text-muted-foreground">
                        {format(new Date(call.date), "HH:mm")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Past */}
      {past.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 md:mb-4">Histórico</h2>
          <div className="space-y-3 md:space-y-0">
            {/* Mobile: Cards */}
            <div className="md:hidden space-y-3">
              {past.map((call) => {
                const project = clientProjects.find(p => p.id === call.projectId);
                return (
                  <div key={call.id} className="panel p-4 opacity-70">
                    <div className="flex items-start justify-between mb-1">
                      <p className="text-sm font-medium text-foreground">{call.title}</p>
                      <StatusBadge status={call.status} className="text-[10px]" />
                    </div>
                    <p className="text-xs text-muted-foreground">{project?.name}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <span className="font-mono-data">{format(new Date(call.date), "dd/MM/yy")}</span>
                      {call.duration && <span className="font-mono-data">{call.duration}min</span>}
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Desktop: List */}
            <div className="hidden md:block panel divide-y divide-border">
              {past.map((call) => {
                const project = clientProjects.find(p => p.id === call.projectId);
                return (
                  <div key={call.id} className="flex items-center px-5 py-4 gap-4 opacity-70">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{call.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{project?.name}</p>
                    </div>
                    <StatusBadge status={call.status} />
                    <div className="text-right">
                      <p className="font-mono-data text-sm text-muted-foreground">{format(new Date(call.date), "dd/MM/yy")}</p>
                      {call.duration && <p className="font-mono-data text-xs text-muted-foreground">{call.duration}min</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Solicitar Chamada</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Título *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Alinhamento mensal" />
            </div>
            <div className="space-y-2">
              <Label>Projeto *</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger><SelectValue placeholder="Selecione o projeto" /></SelectTrigger>
                <SelectContent>
                  {clientProjects.map((p) => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Data *</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
              <div className="space-y-2"><Label>Horário</Label><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
            </div>
            <div className="space-y-2">
              <Label>Pauta / Notas</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tópicos a discutir..." rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Participantes</Label>
              <AttendeeSelector selected={selectedAttendees} onChange={setSelectedAttendees} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={addCallMutation.isPending}>
              {addCallMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Solicitar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientCalls;
