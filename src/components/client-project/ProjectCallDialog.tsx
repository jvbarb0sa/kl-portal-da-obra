import { useState } from 'react';
import { useAddCall } from '@/hooks/useSupabaseMutations';
import { AttendeeSelector } from '@/components/AttendeeSelector';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface ProjectCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
}

export function ProjectCallDialog({ open, onOpenChange, projectId }: ProjectCallDialogProps) {
  const { toast } = useToast();
  const addCallMutation = useAddCall();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [attendees, setAttendees] = useState<string[]>([]);

  const reset = () => { setTitle(''); setDate(''); setTime('10:00'); setNotes(''); setAttendees([]); };

  const handleSubmit = () => {
    if (!title || !date) {
      toast({ title: 'Preencha os campos obrigatórios', description: 'Título e data são obrigatórios.', variant: 'destructive' });
      return;
    }
    addCallMutation.mutate({
      projectId,
      title,
      date: `${date}T${time}:00`,
      notes: notes || undefined,
      attendees,
    });
    toast({ title: 'Chamada solicitada', description: `"${title}" agendada com sucesso.` });
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Solicitar Chamada</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Título *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Dúvida sobre acabamento" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data *</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Horário</Label>
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Pauta / Notas</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tópicos a discutir..." rows={2} />
          </div>
          <div className="space-y-2">
            <Label>Participantes</Label>
            <AttendeeSelector selected={attendees} onChange={setAttendees} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit}>Solicitar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
