import { useState, useEffect, useCallback, useRef } from 'react';
import { Sparkles, Building2, Camera, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import { useAuth } from '@/components/AuthProvider';

function getAllProjectsWithProgress() {
  const projects = getStoreProjects();
  const stages = getStoreStages();
  return projects.map(p => {
    const projectStages = stages.filter(s => s.projectId === p.id);
    const progress = projectStages.length > 0
      ? Math.round(projectStages.reduce((sum, s) => sum + s.progress, 0) / projectStages.length)
      : 0;
    return { ...p, progress };
  });
}

const companyData = {
  name: 'KL Engenharia Elétrica LTDA',
  cnpj: '56.104.172/0001-60',
};

export default function InternalOnboarding() {
  const { user } = useAuth();
  const storageKey = `internal-onboarding-done-${user?.id ?? 'unknown'}`;

  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [animating, setAnimating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    if (user?.id && !localStorage.getItem(storageKey)) {
      setVisible(true);
    }
  }, [user?.id, storageKey]);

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
      setDirection(dir === 'next' ? 'prev' : 'next');
      requestAnimationFrame(() => {
        setAnimating(false);
        setDirection(dir);
      });
    }, 200);
  }, [animating]);

  const next = () => {
    if (step === 1) {
      dismiss();
    } else {
      transition(step + 1, 'next');
    }
  };

  const prev = () => {
    transition(step - 1, 'prev');
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  if (!visible) return null;

  const contentClass = `transition-all duration-300 ease-out ${
    animating
      ? direction === 'next' ? 'opacity-0 translate-x-8' : 'opacity-0 -translate-x-8'
      : 'opacity-100 translate-x-0'
  }`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg mx-4 bg-card rounded-2xl shadow-2xl border border-border overflow-hidden">
        <div className={`px-10 pt-12 pb-8 flex flex-col items-center text-center ${contentClass}`}>
          {step === 0 && (
            <>
              <p className="text-sm font-medium text-primary mb-4 tracking-wide">Olá, bem-vindo 👋</p>
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-foreground tracking-tight mb-3">
                Complete seu Perfil
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mb-6">
                Precisamos de algumas informações para configurar sua conta.
              </p>

              <div className="w-full space-y-4 text-left">
                <div className="flex items-center gap-4 justify-center">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="relative h-16 w-16 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0 group border-2 border-dashed border-border hover:border-primary transition-colors"
                  >
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Camera className="h-5 w-5 text-muted-foreground" />
                    )}
                    <div className="absolute inset-0 bg-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full">
                      <Camera className="h-5 w-5 text-background" />
                    </div>
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  <p className="text-xs text-muted-foreground">Foto (opcional)</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="onboard-name">Nome completo</Label>
                  <Input id="onboard-name" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome completo" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="onboard-role">Cargo</Label>
                  <Input id="onboard-role" value={role} onChange={e => setRole(e.target.value)} placeholder="Ex: Engenheiro, Gerente" />
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-foreground tracking-tight mb-3">
                Confirme seus Vínculos
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mb-6">
                Você foi vinculado à empresa e projetos abaixo. Confirme para acessar o sistema.
              </p>

              <div className="w-full text-left space-y-4">
                <div className="rounded-lg border border-border p-4 space-y-1">
                  <p className="text-xs text-muted-foreground">Empresa</p>
                  <p className="text-sm font-medium text-foreground">{companyData.name}</p>
                  <p className="text-xs text-muted-foreground">CNPJ: {companyData.cnpj}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">Projetos vinculados</p>
                  {getAllProjectsWithProgress().map((p, i) => (
                    <div key={p.id}>
                      {i > 0 && <Separator />}
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <p className="text-sm font-medium text-foreground">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.progress}% concluído</p>
                        </div>
                        <Badge variant="outline">
                          {p.status === 'active' ? 'Ativo' : p.status === 'risk' ? 'Em risco' : p.status === 'cooling' ? 'Esfriando' : p.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-10 pb-8 flex flex-col items-center gap-5">
          <div className="flex items-center gap-2">
            {[0, 1].map(i => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-primary' : 'w-2 bg-muted'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3 w-full">
            {step > 0 && (
              <Button variant="outline" size="sm" onClick={prev} className="gap-1.5" disabled={animating}>
                <ArrowLeft className="h-4 w-4" />
                Anterior
              </Button>
            )}
            <div className="flex-1" />
            <Button
              onClick={next}
              size="sm"
              className="gap-1.5"
              disabled={animating || (step === 0 && !name.trim())}
            >
              {step === 1 ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirmar acesso
                </>
              ) : (
                <>
                  Próximo
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}
