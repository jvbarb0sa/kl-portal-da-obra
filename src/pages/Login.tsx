import { useState, useEffect, useRef } from 'react';
import { Building2, HardHat, ArrowRight, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import logoDark from '@/assets/logo-dark.svg';
import logoWhite from '@/assets/logo-white.svg';
import { useTheme } from 'next-themes';

type PortalTab = 'client' | 'internal';
type LoginState = 'idle' | 'loading' | 'success';
type ErrorType = 'credentials' | 'not_found' | 'not_confirmed' | 'suspended' | 'generic' | null;

const stagger = (i: number) => ({
  animation: `fade-in 0.5s ease-out ${i * 0.1}s both`,
});

const ERROR_MESSAGES: Record<string, { title: string; sub: string; type: ErrorType }> = {
  'Invalid login credentials': {
    title: 'E-mail ou senha incorretos',
    sub: 'Verifique seus dados ou redefina seu acesso',
    type: 'credentials',
  },
  'Email not confirmed': {
    title: 'Seu acesso ainda não foi ativado',
    sub: 'Verifique seu e-mail para concluir o acesso',
    type: 'not_confirmed',
  },
  'User banned': {
    title: 'Seu acesso está temporariamente suspenso',
    sub: 'Entre em contato com a equipe responsável',
    type: 'suspended',
  },
};

function matchError(msg: string): { title: string; sub: string; type: ErrorType } {
  for (const [key, val] of Object.entries(ERROR_MESSAGES)) {
    if (msg.includes(key)) return val;
  }
  return { title: msg, sub: 'Tente novamente ou entre em contato com a equipe.', type: 'generic' };
}

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const { user, portalRoles } = useAuth();
  const previousTheme = useRef(theme);

  const [selectedPortal, setSelectedPortal] = useState<PortalTab>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginState, setLoginState] = useState<LoginState>('idle');
  const [errorInfo, setErrorInfo] = useState<{ title: string; sub: string; type: ErrorType } | null>(null);
  const [portalMismatch, setPortalMismatch] = useState(false);
  const [resending, setResending] = useState(false);

  const busy = loginState !== 'idle';

  // Redirect if already logged in
  useEffect(() => {
    if (user && portalRoles.length > 0) {
      if (!portalRoles.includes(selectedPortal)) {
        setPortalMismatch(true);
        setLoginState('idle');
        supabase.auth.signOut();
        return;
      }
      setPortalMismatch(false);
      setLoginState('success');
      const target = selectedPortal === 'internal' ? '/internal/dashboard' : '/client/projects';
      sessionStorage.setItem('active-portal', selectedPortal);
      setTimeout(() => navigate(target, { replace: true }), 400);
    }
  }, [user, portalRoles, navigate, selectedPortal]);

  // Force light theme
  useEffect(() => {
    previousTheme.current = theme;
    if (theme !== 'light') setTheme('light');
    return () => {
      if (previousTheme.current && previousTheme.current !== 'light') {
        setTheme(previousTheme.current);
      }
    };
  }, []);

  // Clear errors on input change
  useEffect(() => {
    setErrorInfo(null);
    setPortalMismatch(false);
  }, [email, password, selectedPortal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast({ title: 'Preencha todos os campos', description: 'E-mail e senha são obrigatórios.', variant: 'destructive' });
      return;
    }

    setLoginState('loading');
    setErrorInfo(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
    } catch (err: any) {
      const parsed = matchError(err?.message || 'Erro inesperado');
      setErrorInfo(parsed);
      setLoginState('idle');
    }
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) return;
    setResending(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setResending(false);
    if (error) {
      toast({ title: 'Erro ao reenviar', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'E-mail reenviado', description: `Verifique ${email} para ativar seu acesso.` });
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast({ title: 'Informe seu e-mail', description: 'Digite seu e-mail antes de recuperar o acesso.', variant: 'destructive' });
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Link enviado', description: `Verifique o e-mail ${email}.` });
    }
  };

  const portalHint = selectedPortal === 'client' ? 'Acompanhe sua obra' : 'Acesso administrativo';

  const buttonContent = () => {
    if (loginState === 'success') {
      return (
        <>
          <CheckCircle2 className="h-4 w-4" />
          Acessando…
        </>
      );
    }
    if (loginState === 'loading') {
      return (
        <>
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
          Entrando…
        </>
      );
    }
    return (
      <>
        {selectedPortal === 'client' ? 'Acessar minha obra' : 'Entrar no painel'}
        <ArrowRight className="h-4 w-4" />
      </>
    );
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left — branding (desktop) */}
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
        <div className="absolute top-0 right-0 w-96 h-96 bg-[hsl(6,100%,58%)] rounded-full opacity-[0.05] blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[hsl(6,100%,58%)] rounded-full opacity-[0.03] blur-3xl -translate-x-1/2 translate-y-1/2" />
      </div>

      {/* Right — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-8 md:px-10 md:py-10 bg-card relative">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden mb-10" style={stagger(0)}>
            <div className="flex items-center gap-3 mb-2">
              <img src={logoDark} alt="Logo" className="h-10 dark:hidden" />
              <img src={logoWhite} alt="Logo" className="h-10 hidden dark:block" />
              <span className="text-muted-foreground/40 text-lg">|</span>
              <span className="font-display text-sm font-medium text-muted-foreground">Hub da Obra</span>
            </div>
            <p className="text-xs text-muted-foreground">Acesso exclusivo para clientes convidados</p>
          </div>

          {/* Headline */}
          <div style={stagger(1)} className="mb-8">
            <h2 className="font-display text-2xl font-bold text-foreground tracking-tight mb-1.5">
              Acessar sua obra
            </h2>
            <p className="text-sm text-muted-foreground">
              Acompanhe o andamento, documentos e atualizações
            </p>
          </div>

          {/* Portal selector */}
          <div style={stagger(2)} className="mb-7">
            <div className="flex rounded-xl border border-border bg-muted/50 p-1.5 gap-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => setSelectedPortal('client')}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-3.5 text-sm font-semibold transition-all duration-300 ${
                  selectedPortal === 'client'
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                <Building2 className="h-4 w-4" />
                Cliente
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setSelectedPortal('internal')}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-3.5 text-sm font-semibold transition-all duration-300 ${
                  selectedPortal === 'internal'
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                <HardHat className="h-4 w-4" />
                Equipe Interna
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-2.5 transition-all duration-300">{portalHint}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5" style={stagger(3)}>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
                className="h-[3.25rem] text-base rounded-lg border-border/80 transition-all duration-200 focus:scale-[1.005] focus:ring-2 focus:ring-primary/25 focus:border-primary/50 disabled:opacity-50 placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-foreground">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                className="h-[3.25rem] text-base rounded-lg border-border/80 transition-all duration-200 focus:scale-[1.005] focus:ring-2 focus:ring-primary/25 focus:border-primary/50 disabled:opacity-50 placeholder:text-muted-foreground/50"
              />
            </div>

            {/* Portal mismatch */}
            {portalMismatch && (
              <div className="flex items-start gap-3 p-3.5 rounded-xl border text-sm bg-destructive/10 border-destructive/30 text-destructive animate-fade-in">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Este acesso pertence ao portal {selectedPortal === 'internal' ? 'Cliente' : 'Equipe Interna'}</p>
                  <p className="text-destructive/80 text-xs mt-0.5">Selecione o portal correto acima para continuar.</p>
                </div>
              </div>
            )}

            {/* Error */}
            {errorInfo && !portalMismatch && (
              <div className="flex items-start gap-3 p-3.5 rounded-xl border text-sm bg-destructive/10 border-destructive/30 text-destructive animate-fade-in">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{errorInfo.title}</p>
                  <p className="text-destructive/80 text-xs mt-0.5">{errorInfo.sub}</p>
                  {errorInfo.type === 'not_confirmed' && (
                    <button
                      type="button"
                      onClick={handleResendConfirmation}
                      disabled={resending}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3 w-3 ${resending ? 'animate-spin' : ''}`} />
                      {resending ? 'Reenviando…' : 'Reenviar convite'}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full gap-2.5 h-[3.25rem] text-base font-semibold rounded-lg shadow-md shadow-primary/15 active:scale-[0.97] transition-all duration-200 hover:shadow-lg hover:shadow-primary/20"
                disabled={busy}
              >
                {buttonContent()}
              </Button>
            </div>
          </form>

          {/* Footer block */}
          <div className="mt-10 text-center space-y-2.5" style={stagger(4)}>
            <p className="text-xs text-muted-foreground">Acesso liberado pela equipe da obra</p>
            <p className="text-xs text-muted-foreground">
              Problemas para acessar?{' '}
              <button className="text-primary hover:underline font-semibold" onClick={handleForgotPassword}>
                Recuperar acesso
              </button>
            </p>
            <p className="text-[11px] text-muted-foreground/70 leading-relaxed max-w-xs mx-auto">
              Se você não recebeu o acesso, entre em contato com a equipe responsável pela obra.
            </p>
          </div>
        </div>

        {/* FCS-STUDIO tag */}
        <p className="absolute bottom-4 left-0 right-0 text-center lg:text-right lg:left-auto lg:right-6 text-[10px] text-muted-foreground/50 select-none">
          Desenvolvido por FCS-STUDIO
        </p>
      </div>
    </div>
  );
};

export default Login;
