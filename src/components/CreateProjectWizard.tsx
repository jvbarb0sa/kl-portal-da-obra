import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddProject } from '@/hooks/useSupabaseMutations';
import { useToast } from '@/hooks/use-toast';
import { CreateClientDialog } from '@/components/CreateClientDialog';
import { formatCurrency } from '@/lib/utils';
import {
  Building2, CalendarDays, Check, ArrowRight, ArrowLeft,
  Plus, MapPin, DollarSign, Activity,
} from 'lucide-react';
import type { Client, Project } from '@/types';

interface CreateProjectWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clients: Client[];
  onCreated?: (projectId: string) => void;
}

/* ── Step indicator ── */
function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-500 ease-out ${
            i === current
              ? 'w-8 bg-primary animate-pill-slide'
              : i < current
              ? 'w-3 bg-primary/40'
              : 'w-3 bg-muted'
          }`}
        />
      ))}
    </div>
  );
}

/* ── Inline valid icon ── */
function ValidIcon({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="absolute right-3 top-1/2 -translate-y-1/2">
      <Check className="h-4 w-4 text-primary" />
    </div>
  );
}

/* ── Success checkmark ── */
function SuccessCheck() {
  return (
    <div className="animate-success-circle flex items-center justify-center h-20 w-20 rounded-full bg-primary/10">
      <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10">
        <path
          d="M5 13l4 4L19 7"
          stroke="hsl(var(--primary))"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-success-draw"
        />
      </svg>
    </div>
  );
}

const STATUS_LABELS: Record<string, string> = {
  active: 'Ativo',
  cooling: 'Em espera',
  risk: 'Em risco',
  paused: 'Pausado',
};

export function CreateProjectWizard({ open, onOpenChange, clients, onCreated }: CreateProjectWizardProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [animDir, setAnimDir] = useState<'next' | 'prev'>('next');
  const [animating, setAnimating] = useState(false);
  const [success, setSuccess] = useState(false);
  const [createClientOpen, setCreateClientOpen] = useState(false);

  // Step 0 — Identity
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');

  // Step 1 — Configuration
  const [clientId, setClientId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState<string>('active');

  const reset = () => {
    setStep(0); setName(''); setDescription(''); setAddress('');
    setClientId(''); setStartDate(''); setDeadline(''); setBudget('');
    setStatus('active'); setSuccess(false);
  };

  const handleOpenChange = (v: boolean) => {
    if (!v) reset();
    onOpenChange(v);
  };

  const transition = (newStep: number, dir: 'next' | 'prev') => {
    if (animating) return;
    setAnimDir(dir);
    setAnimating(true);
    setTimeout(() => {
      setStep(newStep);
      requestAnimationFrame(() => setAnimating(false));
    }, 200);
  };

  // Validation
  const step0Valid = name.trim().length >= 2;
  const step1Valid = !!clientId && !!deadline;

  const selectedClient = clients.find(c => c.id === clientId);

  const addProjectMutation = useAddProject();

  const handleConfirm = () => {
    addProjectMutation.mutate({
      name: name.trim(),
      clientId,
      description: description.trim(),
      address: address.trim(),
      startDate: startDate || new Date().toISOString().slice(0, 10),
      deadline,
      budget: Number(budget) || 0,
      status: status as Project['status'],
    }, {
      onSuccess: () => {
        setSuccess(true);
        toast({ title: 'Obra criada', description: `"${name}" foi adicionada com sucesso.` });
        setTimeout(() => {
          handleOpenChange(false);
          onCreated?.('');
        }, 1800);
      },
    });
  };

  const contentClass = `transition-all duration-300 ease-out ${
    animating
      ? animDir === 'next' ? 'opacity-0 translate-x-6' : 'opacity-0 -translate-x-6'
      : 'opacity-100 translate-x-0'
  }`;

  const stepIcons = [
    <Building2 key={0} className="h-8 w-8 text-primary" />,
    <CalendarDays key={1} className="h-8 w-8 text-primary" />,
    <Check key={2} className="h-8 w-8 text-primary" />,
  ];

  const stepTitles = ['Sobre a obra', 'Planejamento', 'Confirmação'];
  const stepDescs = [
    'Identifique o projeto com nome e localização.',
    'Defina cliente, prazos e orçamento.',
    'Revise e confirme os dados.',
  ];

  const summaryItems = [
    { icon: <Building2 className="h-4 w-4 text-primary" />, label: 'Obra', value: name },
    ...(address ? [{ icon: <MapPin className="h-4 w-4 text-muted-foreground" />, label: 'Endereço', value: address }] : []),
    ...(selectedClient ? [{ icon: <Building2 className="h-4 w-4 text-primary" />, label: 'Cliente', value: `${selectedClient.name} — ${selectedClient.company}` }] : []),
    { icon: <CalendarDays className="h-4 w-4 text-primary" />, label: 'Prazo', value: deadline ? new Date(deadline + 'T12:00:00').toLocaleDateString('pt-BR') : '—' },
    ...(Number(budget) > 0 ? [{ icon: <DollarSign className="h-4 w-4 text-muted-foreground" />, label: 'Orçamento', value: formatCurrency(Number(budget)) }] : []),
    { icon: <Activity className="h-4 w-4 text-primary" />, label: 'Status', value: STATUS_LABELS[status] || status },
  ];

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
          {/* Progress bar */}
          <div className="px-8 pt-8 pb-2 flex flex-col items-center gap-4">
            <StepIndicator current={step} total={3} />
            <p className="text-xs text-muted-foreground tracking-wide uppercase font-medium">
              Passo {step + 1} de 3 · {stepTitles[step]}
            </p>
          </div>

          {/* Content */}
          <div className={`px-8 pb-4 ${contentClass}`}>
            {/* Hero icon */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 animate-hero-scale-in" key={`icon-${step}`}>
                {success ? <SuccessCheck /> : stepIcons[step]}
              </div>
              <h2 className="font-display text-xl font-semibold text-foreground tracking-tight">
                {success ? 'Obra Criada!' : stepTitles[step]}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {success ? `"${name}" foi adicionada ao sistema.` : stepDescs[step]}
              </p>
            </div>

            {/* Step 0 — Identity */}
            {!success && step === 0 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Nome da obra *</Label>
                  <div className="relative">
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Ed. Aurora Tower"
                      autoFocus
                    />
                    <ValidIcon show={name.trim().length >= 2} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Endereço</Label>
                  <div className="relative">
                    <Input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Rua, número — bairro, cidade"
                    />
                    <ValidIcon show={address.trim().length >= 5} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Descrição breve da obra"
                    rows={2}
                  />
                </div>
              </div>
            )}

            {/* Step 1 — Configuration */}
            {!success && step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Cliente *</Label>
                  <div className="flex gap-2">
                    <Select value={clientId} onValueChange={setClientId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o cliente" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((c) => (
                          <SelectItem key={c.id} value={c.id}>{c.name} — {c.company}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button type="button" variant="outline" size="icon" onClick={() => setCreateClientOpen(true)} title="Nova empresa">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Início</Label>
                    <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Prazo *</Label>
                    <div className="relative">
                      <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
                      <ValidIcon show={!!deadline} />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Orçamento</Label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={budget ? formatCurrency(Number(budget)) : ''}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '');
                        setBudget(digits ? String(Number(digits) / 100) : '');
                      }}
                      placeholder="R$ 0,00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Em andamento</SelectItem>
                        <SelectItem value="cooling">Aguardando</SelectItem>
                        <SelectItem value="risk">Atenção necessária</SelectItem>
                        <SelectItem value="paused">Pausado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 — Confirmation */}
            {!success && step === 2 && (
              <div className="space-y-3">
                {summaryItems.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30 animate-stagger-fade"
                    style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
                  >
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium text-foreground truncate">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {!success && (
            <div className="px-8 pb-8 flex items-center gap-3">
              {step > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => transition(step - 1, 'prev')}
                  className="gap-1.5"
                  disabled={animating}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Voltar
                </Button>
              )}
              <div className="flex-1" />
              {step < 2 ? (
                <Button
                  onClick={() => transition(step + 1, 'next')}
                  size="sm"
                  className="gap-1.5"
                  disabled={animating || (step === 0 ? !step0Valid : !step1Valid)}
                >
                  Próximo
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleConfirm} size="sm" className="gap-1.5" disabled={addProjectMutation.isPending}>
                  <Check className="h-4 w-4" />
                  {addProjectMutation.isPending ? 'Criando...' : 'Criar Obra'}
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CreateClientDialog
        open={createClientOpen}
        onOpenChange={setCreateClientOpen}
        onCreated={(id) => setClientId(id)}
      />
    </>
  );
}
