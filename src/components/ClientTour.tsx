import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useNavigate } from 'react-router-dom';
import {
  Home, FolderKanban, CalendarDays, FileText, Users, Phone,
  Bell, ShieldCheck, Camera, CheckSquare, ArrowRight, ArrowLeft, X, Sparkles, CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TourStep {
  icon: typeof Home;
  title: string;
  description: string;
  route?: string;
}

const tourSteps: TourStep[] = [
  {
    icon: Sparkles,
    title: 'Bem-vindo ao seu Portal',
    description: 'Aqui você acompanha cada detalhe da sua obra em tempo real. Vamos fazer um tour rápido pelas principais seções.',
  },
  {
    icon: Home,
    title: 'Dashboard',
    description: 'Sua visão geral: atualizações recentes, compromissos, prazos e o progresso de cada obra.',
    route: '/client/dashboard',
  },
  {
    icon: FolderKanban,
    title: 'Minhas Obras',
    description: 'Cada projeto em detalhe, progresso por etapa, checklist e status em tempo real.',
    route: '/client/projects',
  },
  {
    icon: CheckSquare,
    title: 'Checklist das Etapas',
    description: 'Veja exatamente o que foi concluído e o que falta em cada etapa da obra.',
  },
  {
    icon: ShieldCheck,
    title: 'Aprovações',
    description: 'Quando a equipe precisar da sua decisão, a solicitação aparece aqui com fotos e detalhes.',
  },
  {
    icon: Camera,
    title: 'Galeria de Fotos',
    description: 'Fotos do progresso organizadas por etapa. Compare o antes e depois a qualquer momento.',
  },
  {
    icon: CalendarDays,
    title: 'Cronograma',
    description: 'O cronograma completo com todas as etapas, prazos e marcos do projeto.',
    route: '/client/timeline',
  },
  {
    icon: FileText,
    title: 'Documentos',
    description: 'Contratos, plantas, relatórios, todos os arquivos organizados em um só lugar.',
    route: '/client/documents',
  },
  {
    icon: Users,
    title: 'Técnicos',
    description: 'A equipe que cuida da sua obra, com contato direto e status de atividade.',
    route: '/client/team',
  },
  {
    icon: Phone,
    title: 'Chamadas',
    description: 'Agende reuniões com a equipe técnica sempre que precisar.',
    route: '/client/calls',
  },
  {
    icon: Bell,
    title: 'Tudo pronto!',
    description: 'Você será notificado em tempo real sobre cada novidade. Explore seu portal à vontade.',
  },
];

/* ── Step Dots ── */
function StepDots({ current, total, onGo }: { current: number; total: number; onGo: (i: number) => void }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          onClick={() => onGo(i)}
          className={cn(
            'h-2 rounded-full transition-all duration-300',
            i === current ? 'w-6 bg-primary' :
            i < current ? 'w-2 bg-primary/30' : 'w-2 bg-muted'
          )}
        />
      ))}
    </div>
  );
}

/* ── Icon Container ── */
function StepIcon({ icon: Icon, isFirst, isLast }: { icon: typeof Home; isFirst: boolean; isLast: boolean }) {
  return (
    <div className="relative">
      {/* Halo ring */}
      {(isFirst || isLast) && (
        <div className={cn(
          'absolute -inset-2 rounded-2xl opacity-20 animate-pulse',
          isFirst ? 'bg-primary' : 'bg-status-success'
        )} />
      )}
      <div className={cn(
        'relative h-14 w-14 rounded-2xl flex items-center justify-center border transition-all duration-300',
        isFirst
          ? 'bg-primary/10 border-primary/20'
          : isLast
            ? 'bg-status-success/10 border-status-success/20'
            : 'bg-muted border-border'
      )}>
        <Icon className={cn(
          'h-6 w-6',
          isFirst ? 'text-primary' : isLast ? 'text-status-success' : 'text-foreground'
        )} />
      </div>
    </div>
  );
}

export default function ClientTour() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const storageKey = `client-tour-done-${user?.id ?? 'unknown'}`;
  const onboardingKey = `client-onboarding-done-${user?.id ?? 'unknown'}`;

  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    const onboardingDone = localStorage.getItem(onboardingKey);
    const tourDone = localStorage.getItem(storageKey);
    if (onboardingDone && !tourDone) {
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, [user?.id, storageKey, onboardingKey]);

  const dismiss = useCallback(() => {
    if (user?.id) localStorage.setItem(storageKey, 'true');
    setVisible(false);
    navigate('/client/dashboard');
  }, [storageKey, user?.id, navigate]);

  const goStep = useCallback((newStep: number) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setStep(newStep);
      const s = tourSteps[newStep];
      if (s.route) navigate(s.route);
      requestAnimationFrame(() => setAnimating(false));
    }, 200);
  }, [animating, navigate]);

  if (!visible) return null;

  const current = tourSteps[step];
  const isLast = step === tourSteps.length - 1;
  const isFirst = step === 0;
  const progress = ((step + 1) / tourSteps.length) * 100;

  return (
    <div className="fixed inset-0 z-[200] flex items-end md:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={dismiss} />

      {/* Card */}
      <div className="relative w-full max-w-[480px] mx-4 mb-4 md:mb-0 bg-card rounded-2xl shadow-premium-lg border border-border overflow-hidden">
        {/* Progress bar */}
        <div className="h-1 bg-muted rounded-t-2xl overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Close */}
        <button
          onClick={dismiss}
          className="absolute top-4 right-4 h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors z-10"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Content */}
        <div className={cn(
          'px-10 pt-10 pb-4 transition-all duration-300 ease-out',
          animating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        )}>
          {/* Icon */}
          <StepIcon icon={current.icon} isFirst={isFirst} isLast={isLast} />

          {/* Step counter */}
          <p className="text-xs tracking-widest uppercase text-muted-foreground/60 mt-5 mb-2 font-mono tabular-nums">
            Passo {step + 1} de {tourSteps.length}
          </p>

          <h3 className="text-xl font-semibold text-foreground tracking-tight mb-2">
            {current.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
            {current.description}
          </p>
        </div>

        {/* Navigation */}
        <div className="px-10 pb-8 pt-4 flex items-center justify-between">
          {/* Dots */}
          <StepDots current={step} total={tourSteps.length} onGo={goStep} />

          {/* Buttons */}
          <div className="flex items-center gap-2">
            {!isFirst && !isLast && (
              <Button
                variant="ghost"
                size="sm"
                onClick={dismiss}
                disabled={animating}
                className="text-xs h-8 px-3 text-muted-foreground"
              >
                Pular
              </Button>
            )}
            {step > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => goStep(step - 1)}
                disabled={animating}
                className="gap-1.5 h-9 px-3"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Anterior
              </Button>
            )}
            {isFirst ? (
              <Button
                size="sm"
                onClick={() => goStep(1)}
                disabled={animating}
                className="gap-1.5 h-9 px-5"
              >
                Iniciar tour
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : isLast ? (
              <Button
                size="sm"
                onClick={dismiss}
                className="gap-1.5 h-9 px-5"
              >
                <CheckCircle2 className="h-4 w-4" />
                Começar a usar
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => goStep(step + 1)}
                disabled={animating}
                className="gap-1.5 h-9 px-5"
              >
                Próximo
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
