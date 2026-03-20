import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAddClient } from '@/hooks/useSupabaseMutations';
import { useToast } from '@/hooks/use-toast';
import { Building2, User, Mail, Phone, ArrowRight, ArrowLeft, Check, Loader2 } from 'lucide-react';

interface CreateClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (clientId: string) => void;
}

/* ── Masks ── */
function maskCNPJ(v: string) {
  return v
    .replace(/\D/g, '')
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function maskPhone(v: string) {
  return v
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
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

export function CreateClientDialog({ open, onOpenChange, onCreated }: CreateClientDialogProps) {
  const { toast } = useToast();
  const addClientMutation = useAddClient();
  const [step, setStep] = useState(0);
  const [animDir, setAnimDir] = useState<'next' | 'prev'>('next');
  const [animating, setAnimating] = useState(false);
  const [success, setSuccess] = useState(false);

  // Fields
  const [company, setCompany] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const reset = () => {
    setStep(0);
    setCompany('');
    setCnpj('');
    setName('');
    setEmail('');
    setPhone('');
    setSuccess(false);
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
  const step0Valid = company.trim().length >= 2;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const step1Valid = name.trim().length >= 2 && emailValid;

  const handleConfirm = () => {
    addClientMutation.mutate(
      {
        name: name.trim(),
        company: company.trim(),
        cnpj: cnpj.replace(/\D/g, '').length === 14 ? cnpj : undefined,
        email: email.trim(),
        phone: phone.replace(/\D/g, '').length >= 10 ? phone : undefined,
      },
      {
        onSuccess: (result) => {
          setSuccess(true);
          toast({ title: 'Empresa criada', description: `"${company}" foi adicionada com sucesso.` });
          setTimeout(() => {
            handleOpenChange(false);
            onCreated?.(result.id);
          }, 1800);
        },
        onError: () => {
          toast({ title: 'Erro ao criar empresa', description: 'Tente novamente.', variant: 'destructive' });
        },
      }
    );
  };

  const contentClass = `transition-all duration-300 ease-out ${
    animating
      ? animDir === 'next' ? 'opacity-0 translate-x-6' : 'opacity-0 -translate-x-6'
      : 'opacity-100 translate-x-0'
  }`;

  // Step icons for the hero
  const stepIcons = [
    <Building2 key={0} className="h-8 w-8 text-primary" />,
    <User key={1} className="h-8 w-8 text-primary" />,
    <Check key={2} className="h-8 w-8 text-primary" />,
  ];

  const stepTitles = ['Identidade', 'Contato', 'Confirmação'];
  const stepDescs = [
    'Dados básicos da empresa.',
    'Quem será o contato principal?',
    'Revise e confirme os dados.',
  ];

  return (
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
              {success ? 'Empresa Criada!' : stepTitles[step]}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {success ? `${company} foi adicionada ao sistema.` : stepDescs[step]}
            </p>
          </div>

          {!success && step === 0 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Empresa *</Label>
                <div className="relative">
                  <Input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Ex: Almeida Incorporações"
                    autoFocus
                  />
                  <ValidIcon show={company.trim().length >= 2} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>CNPJ</Label>
                <div className="relative">
                  <Input
                    value={cnpj}
                    onChange={(e) => setCnpj(maskCNPJ(e.target.value))}
                    placeholder="00.000.000/0000-00"
                    maxLength={18}
                  />
                  <ValidIcon show={cnpj.replace(/\D/g, '').length === 14} />
                </div>
              </div>
            </div>
          )}

          {!success && step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nome do contato *</Label>
                <div className="relative">
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Ricardo Almeida"
                    autoFocus
                  />
                  <ValidIcon show={name.trim().length >= 2} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email *</Label>
                <div className="relative">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@empresa.com"
                  />
                  <ValidIcon show={emailValid} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <div className="relative">
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(maskPhone(e.target.value))}
                    placeholder="(11) 99999-9999"
                    maxLength={15}
                  />
                  <ValidIcon show={phone.replace(/\D/g, '').length >= 10} />
                </div>
              </div>
            </div>
          )}

          {!success && step === 2 && (
            <div className="space-y-3">
              {[
                { icon: <Building2 className="h-4 w-4 text-primary" />, label: 'Empresa', value: company },
                ...(cnpj ? [{ icon: <Building2 className="h-4 w-4 text-muted-foreground" />, label: 'CNPJ', value: cnpj }] : []),
                { icon: <User className="h-4 w-4 text-primary" />, label: 'Contato', value: name },
                { icon: <Mail className="h-4 w-4 text-primary" />, label: 'Email', value: email },
                ...(phone ? [{ icon: <Phone className="h-4 w-4 text-muted-foreground" />, label: 'Telefone', value: phone }] : []),
              ].map((item, i) => (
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
              <Button onClick={handleConfirm} size="sm" className="gap-1.5" disabled={addClientMutation.isPending}>
                {addClientMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {addClientMutation.isPending ? 'Criando...' : 'Criar Empresa'}
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
