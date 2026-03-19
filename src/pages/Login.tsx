import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight, AlertTriangle, ShieldAlert, Clock, UserX, UserRoundX } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { smartLogin } from '@/stores/userStore';
import logoDark from '@/assets/logo-dark.svg';
import logoWhite from '@/assets/logo-white.svg';
import { useTheme } from 'next-themes';

type LoginFeedback = {
  type: 'wrong_portal' | 'invited' | 'suspended' | 'revoked' | 'not_found' | 'wrong_password';
  message: string;
  action?: { label: string; onClick: () => void };
} | null;

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const previousTheme = useRef(theme);

  useEffect(() => {
    previousTheme.current = theme;
    if (theme !== 'light') setTheme('light');
    return () => {
      if (previousTheme.current && previousTheme.current !== 'light') {
        setTheme(previousTheme.current);
      }
    };
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'client' | 'internal'>('client');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [feedback, setFeedback] = useState<LoginFeedback>(null);

  // Clear feedback when user changes input or tab
  useEffect(() => { setFeedback(null); }, [email, password, role]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast({ title: 'Preencha todos os campos', description: 'E-mail e senha são obrigatórios.', variant: 'destructive' });
      return;
    }

    const result = smartLogin(email, password, role);

    if (result.ok) {
      sessionStorage.setItem('portal-role', role);
      if (role === 'client') navigate('/client/projects');
      else navigate('/internal/dashboard');
      return;
    }

    const fail = result as Exclude<typeof result, { ok: true }>;

    if (fail.reason === 'wrong_portal') {
      const isClient = fail.correctPortal === 'client';
      setFeedback({
        type: 'wrong_portal',
        message: isClient
          ? 'Este acesso pertence ao Portal do Cliente. Vamos te levar para o ambiente correto.'
          : 'Este acesso pertence à Equipe Interna. Use o ambiente interno para continuar.',
        action: {
          label: isClient ? 'Mudar para Cliente' : 'Mudar para Equipe Interna',
          onClick: () => setRole(fail.correctPortal),
        },
      });
    } else if (fail.reason === 'invited') {
      setFeedback({ type: 'invited', message: 'Seu acesso foi criado, mas ainda precisa ser ativado. Verifique seu e-mail para o link de ativação.' });
    } else if (fail.reason === 'suspended') {
      setFeedback({ type: 'suspended', message: 'Seu acesso está temporariamente suspenso. Entre em contato com o administrador.' });
    } else if (fail.reason === 'revoked') {
      setFeedback({ type: 'revoked', message: 'Seu acesso foi revogado. Entre em contato com o administrador.' });
    } else if (fail.reason === 'not_found') {
      setFeedback({ type: 'not_found', message: 'Não encontramos uma conta com este e-mail.' });
    } else if (fail.reason === 'wrong_password') {
      setFeedback({ type: 'wrong_password', message: 'Senha incorreta. Verifique e tente novamente.' });
    }
  };

  const handleReset = () => {
    if (!resetEmail.trim()) {
      toast({ title: 'Informe seu e-mail', variant: 'destructive' });
      return;
    }
    toast({ title: 'Link enviado', description: `Um e-mail de redefinição foi enviado para ${resetEmail}.` });
    setResetEmail('');
    setResetOpen(false);
  };

  const feedbackConfig: Record<string, { icon: React.ReactNode; bg: string }> = {
    wrong_portal: { icon: <ShieldAlert className="h-4 w-4 shrink-0" />, bg: 'bg-amber-50 border-amber-200 text-amber-800' },
    invited: { icon: <Clock className="h-4 w-4 shrink-0" />, bg: 'bg-blue-50 border-blue-200 text-blue-800' },
    suspended: { icon: <AlertTriangle className="h-4 w-4 shrink-0" />, bg: 'bg-orange-50 border-orange-200 text-orange-800' },
    revoked: { icon: <UserX className="h-4 w-4 shrink-0" />, bg: 'bg-red-50 border-red-200 text-red-800' },
    not_found: { icon: <UserRoundX className="h-4 w-4 shrink-0" />, bg: 'bg-slate-50 border-slate-200 text-slate-700' },
    wrong_password: { icon: <AlertTriangle className="h-4 w-4 shrink-0" />, bg: 'bg-red-50 border-red-200 text-red-800' },
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[hsl(226,93%,23%)] to-[hsl(226,80%,16%)] items-center justify-center p-16 relative overflow-hidden">
        <div className="max-w-md relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <img src={logoWhite} alt="Logo" className="h-12" />
            <span className="text-white/40 text-lg">|</span>
            <span className="font-display text-base text-white/60">Hub da Obra</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-white tracking-tight mb-4">
            Centro de controle da sua obra.
          </h1>
          <p className="text-white/60 leading-relaxed">
            Acompanhe cada etapa do seu projeto. Acesse documentos, prazos e atualizações em um só lugar.
          </p>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[hsl(6,100%,58%)] rounded-full opacity-[0.05] blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[hsl(6,100%,58%)] rounded-full opacity-[0.03] blur-3xl -translate-x-1/2 translate-y-1/2" />
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-card">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <img src={logoDark} alt="Logo" className="h-10 dark:hidden" />
            <img src={logoWhite} alt="Logo" className="h-10 hidden dark:block" />
            <span className="text-muted-foreground text-lg">|</span>
            <span className="font-display text-base text-muted-foreground">Hub da Obra</span>
          </div>

          <h2 className="font-display text-xl font-semibold text-foreground mb-1">Entrar</h2>
          <p className="text-sm text-muted-foreground mb-8">Acesse sua conta para continuar.</p>

          {/* Role toggle */}
          <div className="flex gap-1 p-1 bg-muted rounded-md mb-6">
            <button
              type="button"
              onClick={() => setRole('client')}
              className={`flex-1 py-2 text-sm rounded-sm font-medium transition-colors ${
                role === 'client'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Cliente
            </button>
            <button
              type="button"
              onClick={() => setRole('internal')}
              className={`flex-1 py-2 text-sm rounded-sm font-medium transition-colors ${
                role === 'internal'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Equipe Interna
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Inline feedback */}
            {feedback && (
              <div className={`flex items-start gap-3 p-3 rounded-lg border text-sm ${feedbackConfig[feedback.type]?.bg}`}>
                {feedbackConfig[feedback.type]?.icon}
                <div className="flex-1 space-y-2">
                  <p>{feedback.message}</p>
                  {feedback.action && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={feedback.action.onClick}
                    >
                      {feedback.action.label}
                    </Button>
                  )}
                </div>
              </div>
            )}

            <Button type="submit" className="w-full gap-2">
              Entrar
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Esqueceu a senha?{' '}
            <button className="text-primary hover:underline" onClick={() => { setResetEmail(email); setResetOpen(true); }}>Redefinir</button>
          </p>
        </div>
      </div>

      {/* Reset password dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Redefinir Senha</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder="seu@email.com" />
            </div>
            <p className="text-xs text-muted-foreground">Enviaremos um link de redefinição para o e-mail informado.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetOpen(false)}>Cancelar</Button>
            <Button onClick={handleReset}>Enviar Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Login;
