import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useNavigate } from 'react-router-dom';
import {
  Home, FolderKanban, CalendarDays, FileText, Users, Phone,
  Bell, ShieldCheck, Camera, CheckSquare, ArrowRight, X, Sparkles,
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
    description: 'Cada projeto em detalhe — progresso por etapa, checklist e status em tempo real.',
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
    description: 'Contratos, plantas, relatórios — todos os arquivos organizados em um só lugar.',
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
    }, 150);
  }, [animating, navigate]);

  if (!visible) return null;

  const current = tourSteps[step];
  const Icon = current.icon;
  const isLast = step === tourSteps.length - 1;
  const isFirst = step === 0;
  const progress = ((step + 1) / tourSteps.length) * 100;

  return (
    <div className="fixed inset-0 z-[200] flex items-end md:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={dismiss} />

      {/* Card */}
      <div className="relative w-full max-w-[420px] mx-4 mb-4 md:mb-0 bg-card rounded-2xl shadow-xl border border-border overflow-hidden">
        {/* Progress bar */}
        <div className="h-[2px] bg-muted">
          <div
            className="h-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Close */}
        <button
          onClick={dismiss}
          className="absolute top-3 right-3 h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors z-10"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Content */}
        <div className={cn(
          'px-7 pt-7 pb-3 transition-all duration-200 ease-out',
          animating ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
        )}>
          {/* Icon */}
          <div className={cn(
            'h-11 w-11 rounded-xl flex items-center justify-center mb-4',
            isFirst ? 'bg-primary/10' : isLast ? 'bg-status-success/10' : 'bg-muted'
          )}>
            <Icon className={cn(
              'h-5 w-5',
              isFirst ? 'text-primary' : isLast ? 'text-status-success' : 'text-foreground'
            )} />
          </div>

          {/* Step counter */}
          <p className="text-[11px] font-mono tabular-nums text-muted-foreground/60 mb-1.5">
            {step + 1} / {tourSteps.length}
          </p>

          <h3 className="text-[17px] font-semibold text-foreground tracking-tight mb-1.5">
            {current.title}
          </h3>
          <p className="text-[13px] text-muted-foreground leading-relaxed">
            {current.description}
          </p>
        </div>

        {/* Navigation */}
        <div className="px-7 pb-6 pt-3 flex items-center justify-between">
          {/* Dots */}
          <div className="flex items-center gap-1">
            {tourSteps.map((_, i) => (
              <button
                key={i}
                onClick={() => goStep(i)}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  i === step ? 'w-5 bg-primary' :
                  i < step ? 'w-1.5 bg-primary/30' : 'w-1.5 bg-muted'
                )}
              />
            ))}
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => goStep(step - 1)}
                disabled={animating}
                className="text-xs h-8 px-3"
              >
                Anterior
              </Button>
            )}
            {isFirst ? (
              <Button
                size="sm"
                onClick={() => goStep(1)}
                disabled={animating}
                className="gap-1 h-8"
              >
                Iniciar tour
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : isLast ? (
              <Button
                size="sm"
                onClick={dismiss}
                className="h-8"
              >
                Começar a usar
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => goStep(step + 1)}
                disabled={animating}
                className="gap-1 h-8"
              >
                Próximo
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        {/* Skip link */}
        {!isLast && step > 0 && (
          <div className="px-7 pb-4 -mt-1">
            <button onClick={dismiss} className="text-[11px] text-muted-foreground/50 hover:text-muted-foreground transition-colors">
              Pular tour
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
