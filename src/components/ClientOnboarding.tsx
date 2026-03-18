import { useState, useEffect, useCallback } from 'react';
import { Sparkles, FolderKanban, CalendarDays, FileText, Users, Phone, Rocket, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const STORAGE_KEY = 'client-onboarding-done';

const steps = [
  {
    icons: [Sparkles],
    title: 'Bem-vindo ao Hub da Obra',
    description: 'Aqui você acompanha tudo sobre seus projetos em tempo real. Progresso, documentos, equipe e muito mais — tudo num só lugar.',
    accent: 'Olá, Ricardo 👋',
  },
  {
    icons: [FolderKanban],
    title: 'Suas Obras',
    description: 'Veja o progresso de cada etapa, acompanhe o status atual e fique por dentro dos prazos dos seus projetos.',
  },
  {
    icons: [CalendarDays, FileText],
    title: 'Cronograma & Documentos',
    description: 'Acompanhe o cronograma detalhado com visão Gantt e acesse todos os documentos do projeto organizados por categoria.',
  },
  {
    icons: [Users, Phone],
    title: 'Equipe & Chamadas',
    description: 'Conheça os técnicos responsáveis pela sua obra e agende chamadas diretamente pelo portal.',
  },
  {
    icons: [Rocket],
    title: 'Tudo pronto!',
    description: 'Você está pronto para acompanhar suas obras. Explore cada seção e fique sempre atualizado.',
    cta: 'Começar a explorar',
  },
];

export default function ClientOnboarding() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setVisible(false);
  };

  const transition = useCallback((newStep: number, dir: 'next' | 'prev') => {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setStep(newStep);
      setDirection(dir === 'next' ? 'prev' : 'next'); // enter from opposite side
      requestAnimationFrame(() => {
        setAnimating(false);
        setDirection(dir); // reset
      });
    }, 200);
  }, [animating]);

  const next = () => {
    if (step === steps.length - 1) {
      dismiss();
    } else {
      transition(step + 1, 'next');
    }
  };

  const prev = () => {
    transition(step - 1, 'prev');
  };

  if (!visible) return null;

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const isFirst = step === 0;

  const contentClass = `transition-all duration-300 ease-out ${
    animating
      ? direction === 'next' ? 'opacity-0 translate-x-8' : 'opacity-0 -translate-x-8'
      : 'opacity-100 translate-x-0'
  }`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg mx-4 bg-card rounded-2xl shadow-2xl border border-border overflow-hidden">
        <div className={`px-10 pt-12 pb-8 flex flex-col items-center text-center ${contentClass}`}>
          {current.accent && (
            <p className="text-sm font-medium text-primary mb-4 tracking-wide">{current.accent}</p>
          )}

          <div className="flex items-center gap-3 mb-6">
            {current.icons.map((Icon, i) => (
              <div
                key={i}
                className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center"
              >
                <Icon className="h-8 w-8 text-primary" />
              </div>
            ))}
          </div>

          <h2 className="font-display text-2xl font-semibold text-foreground tracking-tight mb-3">
            {current.title}
          </h2>

          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
            {current.description}
          </p>
        </div>

        <div className="px-10 pb-8 flex flex-col items-center gap-5">
          <div className="flex items-center gap-2">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-primary' : 'w-2 bg-muted'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3 w-full">
            {!isFirst && (
              <Button variant="outline" size="sm" onClick={prev} className="gap-1.5" disabled={animating}>
                <ArrowLeft className="h-4 w-4" />
                Anterior
              </Button>
            )}
            <div className="flex-1" />
            <Button onClick={next} size="sm" className="gap-1.5" disabled={animating}>
              {isLast ? (current.cta || 'Concluir') : 'Próximo'}
              {!isLast && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>

          {!isLast && (
            <button
              onClick={dismiss}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Pular introdução
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
