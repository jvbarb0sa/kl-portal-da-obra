import { useState, useEffect } from 'react';
import { Sparkles, LayoutDashboard, FolderKanban, DollarSign, Users, GanttChart, Rocket, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const STORAGE_KEY = 'internal-onboarding-done';

const steps = [
  {
    icons: [Sparkles],
    title: 'Bem-vindo ao Painel Interno',
    description: 'Gerencie projetos, equipe e custos em um só lugar. Tudo o que você precisa para operar com eficiência.',
    accent: 'Olá, Karla 👋',
  },
  {
    icons: [LayoutDashboard],
    title: 'Dashboard',
    description: 'Visão geral com KPIs em tempo real, alertas de risco e próximas reuniões — tudo na sua tela inicial.',
  },
  {
    icons: [FolderKanban, DollarSign],
    title: 'Projetos & Custos',
    description: 'Acompanhe o progresso de cada obra, controle orçamentos, despesas e margens de forma centralizada.',
  },
  {
    icons: [Users, GanttChart],
    title: 'Equipe & Timeline',
    description: 'Gerencie sua equipe, atribua responsáveis às etapas e visualize o cronograma geral dos projetos.',
  },
  {
    icons: [Rocket],
    title: 'Tudo pronto!',
    description: 'Você está pronto para operar. Explore cada seção e mantenha seus projetos sob controle.',
    cta: 'Começar a operar',
  },
];

export default function InternalOnboarding() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setVisible(false);
  };

  const next = () => {
    if (step === steps.length - 1) {
      dismiss();
    } else {
      setStep(s => s + 1);
    }
  };

  const prev = () => {
    setStep(s => s - 1);
  };

  if (!visible) return null;

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const isFirst = step === 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg mx-4 bg-card rounded-2xl shadow-2xl border border-border overflow-hidden">
        <div className="px-10 pt-12 pb-8 flex flex-col items-center text-center">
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
              <Button variant="outline" size="sm" onClick={prev} className="gap-1.5">
                <ArrowLeft className="h-4 w-4" />
                Anterior
              </Button>
            )}
            <div className="flex-1" />
            <Button onClick={next} size="sm" className="gap-1.5">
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
