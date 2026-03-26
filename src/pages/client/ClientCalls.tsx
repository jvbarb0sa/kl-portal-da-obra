import { useProjectStore } from '@/stores/projectStore';
import { useAddCall } from '@/hooks/useSupabaseMutations';
import { StatusBadge } from '@/components/StatusBadge';
import { AttendeeSelector } from '@/components/AttendeeSelector';
import { PageHero } from '@/components/PageHero';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Phone, Plus, Loader2, Calendar } from 'lucide-react';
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

  const clientProjects = projects;
  const clientProjectIds = clientProjects.map(p => p.id);
  const clientCalls = calls.filter(c => clientProjectIds.includes(c.projectId));
  const scheduled = clientCalls.filter(c => c.status === 'scheduled').sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const past = clientCalls.filter(c => c.status !== 'scheduled').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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
    <div className="p-5 md:p-8 max-w-[1100px] space-y-5">
      {/* Hero */}
      <div className="surface-hero px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Chamadas</h1>
            <p className="page-subtitle">Agenda de alinhamento e acompanhamento</p>
          </div>
          <div className="flex items-center gap-3">
            {scheduled.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5 text-[12px] text-muted-foreground/50">
                <Calendar className="h-3.5 w-3.5" />
                <span className="font-semibold text-foreground tabular-nums">{scheduled.length}</span> agendada{scheduled.length !== 1 && 's'}
              </div>
            )}
            <Button size="sm" onClick={() => setDialogOpen(true)} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Solicitar</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Scheduled — Primary */}
      {scheduled.length > 0 && (
        <section>
          <p className="section-label mb-3">Agendadas</p>
          <div className="surface-primary divide-y divide-border/40">
            {scheduled.map((call) => {
              const project = clientProjects.find(p => p.id === call.projectId);
              return (
                <div key={call.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/8 flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4 text-primary/70" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">{call.title}</p>
                    <p className="text-[11px] text-muted-foreground/50 mt-0.5">
                      {project?.name}{call.notes ? ` · ${call.notes}` : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono-data text-[13px] font-semibold text-foreground tabular-nums">
                      {format(new Date(call.date), "dd MMM", { locale: ptBR })}
                    </p>
                    <p className="font-mono-data text-[11px] text-muted-foreground/40 tabular-nums">
                      {format(new Date(call.date), "HH:mm")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Past — Support */}
      {past.length > 0 && (
        <section>
          <p className="section-label mb-3">Histórico</p>
          <div className="surface-support divide-y divide-border/30">
            {past.map((call) => {
              const project = clientProjects.find(p => p.id === call.projectId);
              return (
                <div key={call.id} className="flex items-center gap-4 px-5 py-3.5 opacity-60">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-foreground">{call.title}</p>
                    <p className="text-[11px] text-muted-foreground/40">{project?.name}</p>
                  </div>
                  <StatusBadge status={call.status} />
                  <div className="text-right shrink-0">
                    <p className="font-mono-data text-[12px] text-muted-foreground/50 tabular-nums">
                      {format(new Date(call.date), "dd/MM/yy")}
                    </p>
                    {call.duration && (
                      <p className="font-mono-data text-[10px] text-muted-foreground/30 tabular-nums">{call.duration}min</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty */}
      {clientCalls.length === 0 && (
        <div className="surface-primary flex flex-col items-center justify-center py-20 text-center">
          <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Phone className="h-6 w-6 text-muted-foreground/30" />
          </div>
          <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhuma chamada registrada</h3>
          <p className="text-[13px] text-muted-foreground/60 max-w-[340px]">
            Solicite uma chamada para alinhar com a equipe técnica.
          </p>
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
