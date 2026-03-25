import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, FolderKanban, CalendarDays, FileText, Users, Phone,
  Bell, ShieldCheck, Camera, CheckSquare, ArrowRight, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TourStep {
  icon: typeof Home;
  title: string;
  description: string;
  route?: string;
  highlight?: string; // optional CSS selector to highlight
}

const tourSteps: TourStep[] = [
  {
    icon: Home,
    title: 'Dashboard',
    description: 'Visão geral de todas as suas obras: atualizações recentes, compromissos e prazos importantes.',
    route: '/client/dashboard',
  },
  {
    icon: FolderKanban,
    title: 'Minhas Obras',
    description: 'Acesse cada projeto individualmente, veja o progresso em tempo real e a etapa atual.',
    route: '/client/projects',
  },
  {
    icon: CheckSquare,
    title: 'Checklist das Etapas',
    description: 'Dentro de cada obra, acompanhe exatamente o que já foi feito e o que falta em cada etapa.',
  },
  {
    icon: ShieldCheck,
    title: 'Aprovações',
    description: 'Quando a equipe precisar da sua decisão, você receberá uma solicitação de aprovação diretamente no portal.',
  },
  {
    icon: Camera,
    title: 'Galeria de Fotos',
    description: 'Fotos do progresso da obra organizadas por etapa. Você pode comparar Antes × Depois.',
  },
  {
    icon: CalendarDays,
    title: 'Cronograma',
    description: 'Visualize o cronograma completo do projeto com todas as etapas e seus prazos.',
    route: '/client/timeline',
  },
  {
    icon: FileText,
    title: 'Documentos',
    description: 'Contratos, plantas, relatórios e todos os arquivos do projeto em um só lugar.',
    route: '/client/documents',
  },
  {
    icon: Users,
    title: 'Técnicos',
    description: 'Conheça os profissionais que trabalham nas suas obras e entre em contato diretamente.',
    route: '/client/team',
  },
  {
    icon: Phone,
    title: 'Chamadas',
    description: 'Solicite e gerencie chamadas com a equipe técnica quando precisar tirar dúvidas.',
    route: '/client/calls',
  },
  {
    icon: Bell,
    title: 'Notificações',
    description: 'Você será notificado em tempo real sobre atualizações, novos documentos, aprovações pendentes e mais.',
  },
];

export default function ClientTour() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const storageKey = `client-tour-done-${user?.id ?? 'unknown'}`;
  const onboardingKey = `client-onboarding-done-${user?.id ?? 'unknown'}`;

  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    // Only show tour after onboarding is complete
    const onboardingDone = localStorage.getItem(onboardingKey);
    const tourDone = localStorage.getItem(storageKey);
    if (onboardingDone && !tourDone) {
      // Delay slightly so layout settles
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
      // Navigate to route if step has one
      const s = tourSteps[newStep];
      if (s.route) navigate(s.route);
      requestAnimationFrame(() => setAnimating(false));
    }, 150);
  }, [animating, navigate]);

  if (!visible) return null;

  const current = tourSteps[step];
  const Icon = current.icon;
  const isLast = step === tourSteps.length - 1;
  const progress = ((step + 1) / tourSteps.length) * 100;

  return (
    <div className="fixed inset-0 z-[200] flex items-end md:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={dismiss} />

      {/* Card */}
      <div className="relative w-full max-w-md mx-4 mb-4 md:mb-0 bg-card rounded-2xl shadow-premium-lg border border-border overflow-hidden">
        {/* Progress bar */}
        <div className="h-0.5 bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300 ease-out"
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
          'px-8 pt-8 pb-4 transition-all duration-200 ease-out',
          animating ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
        )}>
          {/* Icon */}
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
            <Icon className="h-6 w-6 text-primary" />
          </div>

          {/* Step counter */}
          <p className="text-[11px] font-mono-data text-muted-foreground mb-1">
            {step + 1} de {tourSteps.length}
          </p>

          <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">
            {current.title}
          </h3>
          <p className="text-[13px] text-muted-foreground leading-relaxed">
            {current.description}
          </p>
        </div>

        {/* Navigation dots + buttons */}
        <div className="px-8 pb-6 pt-2 flex items-center justify-between">
          {/* Dots */}
          <div className="flex items-center gap-1">
            {tourSteps.map((_, i) => (
              <button
                key={i}
                onClick={() => goStep(i)}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  i === step ? 'w-6 bg-primary' :
                  i < step ? 'w-2 bg-primary/40' : 'w-2 bg-muted'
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
                className="text-xs h-8"
              >
                Anterior
              </Button>
            )}
            {isLast ? (
              <Button
                size="sm"
                onClick={dismiss}
                className="gap-1.5 h-8"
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
      </div>
    </div>
  );
}
