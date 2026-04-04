import { motion } from 'framer-motion';
import { useProjectStore } from '@/stores/projectStore';
import { useAddCall } from '@/hooks/useSupabaseMutations';
import { AttendeeSelector } from '@/components/AttendeeSelector';
import { PageHero, HeroStatChip } from '@/components/PageHero';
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
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Phone, Plus, Loader2, Clock, CheckCircle2, XCircle } from 'lucide-react';

const statusConfig: Record<string, { label: string; icon: typeof Clock; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  scheduled: { label: 'Agendada', icon: Clock, variant: 'default' },
  completed: { label: 'Concluída', icon: CheckCircle2, variant: 'secondary' },
  cancelled: { label: 'Cancelada', icon: XCircle, variant: 'outline' },
};

const heroMotion = {
  initial: { opacity: 0, y: -10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

const contentMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, delay: 0.15, ease: 'easeOut' } },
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
    <div className="p-5 md:p-8 space-y-6">
      <motion.div {...heroMotion}>
        <PageHero title="Chamadas" subtitle="Agenda de alinhamento e acompanhamento" icon={<Phone />}>
          <div className="flex items-center gap-3">
            {scheduled.length > 0 && (
              <HeroStatChip label="Agendadas" value={scheduled.length} icon={<Calendar />} />
            )}
            <Button size="sm" onClick={() => setDialogOpen(true)} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Solicitar</span>
            </Button>
          </div>
        </PageHero>
      </motion.div>

      <motion.div {...contentMotion}>
        {clientCalls.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-14 w-14 rounded-[6px] bg-muted flex items-center justify-center mb-4">
                <Phone className="h-6 w-6 text-muted-foreground/30" />
              </div>
              <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhuma chamada registrada</h3>
              <p className="text-[13px] text-muted-foreground max-w-[340px]">
                Solicite uma chamada para alinhar com a equipe técnica.
              </p>
            </CardContent>
          </Card>
        ) : (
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
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground text-sm">
                    Nenhuma chamada agendada no momento.
                  </CardContent>
                </Card>
              ) : (
                <>
                  {scheduled.map((call) => {
                    const project = clientProjects.find(p => p.id === call.projectId);
                    return (
                      <Card key={call.id} className="group hover:border-foreground/15 hover:-translate-y-[1px] transition-all duration-200">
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
                    );
                  })}
                  {scheduled.length <= 2 && (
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
                  )}
                </>
              )}
            </TabsContent>

            <TabsContent value="history" className="space-y-3">
              {past.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground text-sm">
                    Nenhuma chamada no histórico.
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-0 divide-y divide-border">
                    {past.map((call) => {
                      const project = clientProjects.find(p => p.id === call.projectId);
                      const config = statusConfig[call.status] || statusConfig.completed;
                      const StatusIcon = config.icon;
                      return (
                        <div key={call.id} className="flex items-center gap-4 px-4 md:px-5 py-3.5">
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
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        )}
      </motion.div>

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
