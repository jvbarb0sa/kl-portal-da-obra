import { motion } from 'framer-motion';
import { useProjectStore } from '@/stores/projectStore';
import { useAddCall } from '@/hooks/useSupabaseMutations';
import { AttendeeSelector } from '@/components/AttendeeSelector';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { PageSkeleton } from '@/components/PageSkeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState, useMemo, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Phone, Plus, Loader2, Clock, CheckCircle2, XCircle, Search } from 'lucide-react';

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
    <div className="p-5 md:p-8 space-y-6">
      <motion.div {...fadeUp}>
        <PageHero title="Chamadas" subtitle="Agenda de alinhamento e acompanhamento" icon={<Phone />}>
          <div className="flex items-center gap-3">
            {clientCalls.length > 0 && (
              <HeroStatChip label="Agendadas" value={scheduled.length} icon={<Calendar />} />
            )}
            <Button size="sm" onClick={() => setDialogOpen(true)} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Solicitar</span>
            </Button>
          </div>
        </PageHero>
      </motion.div>

      {clientCalls.length === 0 ? (
        <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-14 w-14 rounded-[6px] bg-primary/5 flex items-center justify-center mb-4">
                <Phone className="h-7 w-7 text-primary/30" />
              </div>
              <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhuma chamada registrada</h3>
              <p className="text-[13px] text-muted-foreground max-w-[340px] mb-5">
                Solicite uma chamada para alinhar com a equipe técnica sobre o andamento da obra.
              </p>
              <Button size="sm" onClick={() => setDialogOpen(true)} className="gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Solicitar chamada
              </Button>
            </CardContent>
          </Card>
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
                className="pl-9 h-9 text-[13px] bg-card border-border placeholder:text-muted-foreground"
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
                    <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px]">{scheduled.length}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="history" className="gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Histórico
                  {past.length > 0 && (
                    <Badge variant="outline" className="ml-1 h-5 px-1.5 text-[10px]">{past.length}</Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="scheduled" className="space-y-3">
                {scheduled.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 flex flex-col items-center text-center">
                      <Clock className="h-5 w-5 text-muted-foreground/30 mb-2" />
                      <p className="text-sm text-muted-foreground">
                        {search ? 'Nenhuma chamada agendada corresponde à busca.' : 'Nenhuma chamada agendada no momento.'}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <motion.div variants={container} initial="initial" animate="animate" className="space-y-3">
                    {scheduled.map((call) => {
                      const project = clientProjects.find(p => p.id === call.projectId);
                      return (
                        <motion.div key={call.id} variants={fadeUp}>
                          <Card className="group hover:border-foreground/15 hover:-translate-y-[1px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-200 active:scale-[0.985]">
                            <CardContent className="flex items-center gap-4 p-4 md:p-5">
                              <div className="h-10 w-10 rounded-[6px] bg-primary/8 flex items-center justify-center shrink-0">
                                <Phone className="h-4 w-4 text-primary/70" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <p className="text-[13px] font-semibold text-foreground truncate">{call.title}</p>
                                  <Badge variant="default" className="text-[10px] h-5 shrink-0">Agendada</Badge>
                                </div>
                                <p className="text-[11px] text-muted-foreground">
                                  {project?.name}{call.notes ? ` · ${call.notes}` : ''}
                                </p>
                              </div>
                              <Separator orientation="vertical" className="h-8 hidden md:block" />
                              <div className="text-right shrink-0">
                                <p className="text-[13px] font-semibold text-foreground tabular-nums">
                                  {format(new Date(call.date), "dd MMM", { locale: ptBR })}
                                </p>
                                <p className="text-[11px] text-muted-foreground tabular-nums">
                                  {format(new Date(call.date), "HH:mm")}
                                </p>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                    {scheduled.length <= 2 && (
                      <motion.div variants={fadeUp}>
                        <div className="flex items-center gap-3 bg-muted/40 border border-border/50 rounded-[6px] px-5 py-4">
                          <div className="h-9 w-9 rounded-[6px] bg-primary/8 flex items-center justify-center shrink-0">
                            <Plus className="h-4 w-4 text-primary/70" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium text-foreground">Precisa alinhar com a equipe?</p>
                            <p className="text-[12px] text-muted-foreground/60">Solicite uma chamada para discutir andamento, dúvidas ou decisões.</p>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => setDialogOpen(true)} className="shrink-0">Solicitar</Button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-3">
                {past.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 flex flex-col items-center text-center">
                      <CheckCircle2 className="h-5 w-5 text-muted-foreground/30 mb-2" />
                      <p className="text-sm text-muted-foreground">
                        {search ? 'Nenhuma chamada no histórico corresponde à busca.' : 'Nenhuma chamada no histórico.'}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="p-0 divide-y divide-border">
                      {past.map((call, i) => {
                        const project = clientProjects.find(p => p.id === call.projectId);
                        const config = statusConfig[call.status] || statusConfig.completed;
                        const StatusIcon = config.icon;
                        return (
                          <motion.div
                            key={call.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04, duration: 0.22 }}
                            className="flex items-center gap-4 px-4 md:px-5 py-3.5 hover:bg-muted/30 transition-colors"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-[13px] font-medium text-foreground">{call.title}</p>
                              <p className="text-[11px] text-muted-foreground">{project?.name}</p>
                            </div>
                            <Badge variant={config.variant} className="gap-1 text-[10px] h-5 shrink-0">
                              <StatusIcon className="h-3 w-3" />
                              {config.label}
                            </Badge>
                            <div className="text-right shrink-0">
                              <p className="text-[12px] text-muted-foreground tabular-nums">
                                {format(new Date(call.date), "dd/MM/yy")}
                              </p>
                              {call.duration && (
                                <p className="text-[10px] text-muted-foreground/60 tabular-nums">{call.duration}min</p>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </CardContent>
                  </Card>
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
