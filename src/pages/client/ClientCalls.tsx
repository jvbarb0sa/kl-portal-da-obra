import { motion } from 'framer-motion';
import { useProjectStore } from '@/stores/projectStore';
import { useAddCall } from '@/hooks/useSupabaseMutations';
import { AttendeeSelector } from '@/components/AttendeeSelector';
import { PageSkeleton } from '@/components/PageSkeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState, useMemo, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Phone, Plus, Loader2, Clock, CheckCircle2, XCircle, Search } from 'lucide-react';

const statusConfig: Record<string, { label: string; icon: typeof Clock; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  scheduled: { label: 'Agendada', icon: Clock, variant: 'default' },
  completed: { label: 'Concluída', icon: CheckCircle2, variant: 'secondary' },
  cancelled: { label: 'Cancelada', icon: XCircle, variant: 'outline' },
};

const container = {
  animate: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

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
  const [search, setSearch] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  const clientProjects = projects;
  const clientProjectIds = clientProjects.map(p => p.id);
  const clientCalls = calls.filter(c => clientProjectIds.includes(c.projectId));

  const scheduled = useMemo(() =>
    clientCalls
      .filter(c => c.status === 'scheduled')
      .filter(c => !search.trim() || c.title.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [clientCalls, search]
  );

  const past = useMemo(() =>
    clientCalls
      .filter(c => c.status !== 'scheduled')
      .filter(c => !search.trim() || c.title.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [clientCalls, search]
  );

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

  if (!ready) return <PageSkeleton variant="cards" />;

  return (
    <div className="p-5 md:p-8 space-y-4">
      <motion.div {...fadeUp} className="flex items-end justify-between border-b border-border pb-3">
        <div>
          <h1 className="text-[15px] font-semibold text-foreground tracking-tight">Chamadas</h1>
          <p className="text-[12px] text-muted-foreground mt-0.5">Agenda de alinhamento e acompanhamento</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="font-mono-data text-[12px] text-muted-foreground">
            <span className="tabular-nums text-foreground">{scheduled.length}</span> agendadas
            <span className="text-muted-foreground/60"> · </span>
            <span className="tabular-nums text-foreground">{past.length}</span> históricas
          </div>
          <Button size="sm" onClick={() => setDialogOpen(true)} className="h-8 gap-1.5">
            <Plus className="h-3.5 w-3.5" /> Solicitar
          </Button>
        </div>
      </motion.div>

      {clientCalls.length === 0 ? (
        <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
          <div className="rounded-[6px] border border-dashed border-border bg-card py-14 px-6 flex flex-col items-center text-center">
            <Phone className="h-5 w-5 text-muted-foreground/40 mb-3" />
            <p className="text-[13px] font-medium text-foreground mb-1">Nenhuma chamada registrada</p>
            <p className="text-[12px] text-muted-foreground max-w-[340px] mb-4">
              Solicite uma chamada para alinhar com a equipe técnica.
            </p>
            <Button size="sm" variant="outline" onClick={() => setDialogOpen(true)} className="h-8 gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Solicitar chamada
            </Button>
          </div>
        </motion.div>
      ) : (
        <motion.div variants={container} initial="initial" animate="animate" className="space-y-4">
          {/* Search */}
          <motion.div variants={fadeUp}>
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar chamada…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-8 text-[13px] bg-card border-border placeholder:text-muted-foreground"
              />
            </div>
          </motion.div>

          <motion.div variants={fadeUp}>
            <Tabs defaultValue="scheduled" className="space-y-4">
              <TabsList>
                <TabsTrigger value="scheduled" className="gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Agendadas
                  {scheduled.length > 0 && (
                    <span className="ml-1 font-mono-data text-[11px] text-muted-foreground tabular-nums">{scheduled.length}</span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="history" className="gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Histórico
                  {past.length > 0 && (
                    <span className="ml-1 font-mono-data text-[11px] text-muted-foreground tabular-nums">{past.length}</span>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="scheduled" className="space-y-2">
                {scheduled.length === 0 ? (
                  <div className="rounded-[6px] border border-dashed border-border bg-card py-10 text-center">
                    <p className="text-[13px] text-muted-foreground">
                      {search ? 'Nenhuma chamada agendada corresponde à busca.' : 'Nenhuma chamada agendada no momento.'}
                    </p>
                  </div>
                ) : (
                  <motion.div variants={container} initial="initial" animate="animate" className="rounded-[6px] border border-border bg-card divide-y divide-border overflow-hidden">
                    {scheduled.map((call) => {
                      const project = clientProjects.find(p => p.id === call.projectId);
                      return (
                        <motion.div key={call.id} variants={fadeUp} className="flex items-center gap-4 px-4 py-3 hover:bg-accent/40 transition-colors">
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium text-foreground truncate">{call.title}</p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {project?.name}{call.notes ? ` · ${call.notes}` : ''}
                            </p>
                          </div>
                          <div className="text-right shrink-0 font-mono-data">
                            <p className="text-[13px] text-foreground tabular-nums">
                              {format(new Date(call.date), "dd MMM", { locale: ptBR })}
                            </p>
                            <p className="text-[11px] text-muted-foreground tabular-nums">
                              {format(new Date(call.date), "HH:mm")}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-2">
                {past.length === 0 ? (
                  <div className="rounded-[6px] border border-dashed border-border bg-card py-10 text-center">
                    <p className="text-[13px] text-muted-foreground">
                      {search ? 'Nenhuma chamada no histórico corresponde à busca.' : 'Nenhuma chamada no histórico.'}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-[6px] border border-border bg-card divide-y divide-border overflow-hidden">
                    {past.map((call) => {
                      const project = clientProjects.find(p => p.id === call.projectId);
                      const config = statusConfig[call.status] || statusConfig.completed;
                      return (
                        <div key={call.id} className="flex items-center gap-4 px-4 py-3 hover:bg-accent/40 transition-colors">
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium text-foreground truncate">{call.title}</p>
                            <p className="text-[11px] text-muted-foreground truncate">{project?.name}</p>
                          </div>
                          <Badge variant={config.variant} className="text-[10px] h-5 shrink-0">{config.label}</Badge>
                          <div className="text-right shrink-0 font-mono-data">
                            <p className="text-[12px] text-muted-foreground tabular-nums">
                              {format(new Date(call.date), "dd/MM/yy")}
                            </p>
                            {call.duration && (
                              <p className="text-[10px] text-muted-foreground/60 tabular-nums">{call.duration}min</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </motion.div>
        </motion.div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Solicitar Chamada</DialogTitle>
            <DialogDescription>Agende uma chamada com a equipe técnica.</DialogDescription>
          </DialogHeader>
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
