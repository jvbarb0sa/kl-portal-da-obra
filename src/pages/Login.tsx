import { useState, useEffect, useRef } from 'react';
import { Building2, HardHat } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight, AlertTriangle, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import logoDark from '@/assets/logo-dark.svg';
import logoWhite from '@/assets/logo-white.svg';
import { useTheme } from 'next-themes';

type PortalTab = 'client' | 'internal';

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const { user, portalRoles } = useAuth();
  const previousTheme = useRef(theme);

  const [selectedPortal, setSelectedPortal] = useState<PortalTab>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [portalMismatch, setPortalMismatch] = useState(false);

  // If already logged in, redirect based on actual roles
  useEffect(() => {
    if (user && portalRoles.length > 0) {
      if (!portalRoles.includes(selectedPortal)) {
        // User doesn't have access to selected portal — show error, sign out
        setPortalMismatch(true);
        setLoading(false);
        supabase.auth.signOut();
        return;
      }
      setPortalMismatch(false);
      const target = selectedPortal === 'internal' ? '/internal/dashboard' : '/client/projects';
      sessionStorage.setItem('active-portal', selectedPortal);
      navigate(target, { replace: true });
    }
  }, [user, portalRoles, navigate, selectedPortal]);

  useEffect(() => {
    previousTheme.current = theme;
    if (theme !== 'light') setTheme('light');
    return () => {
      if (previousTheme.current && previousTheme.current !== 'light') {
        setTheme(previousTheme.current);
      }
    };
  }, []);

  useEffect(() => { setError(null); setPortalMismatch(false); }, [email, password, isSignUp, selectedPortal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast({ title: 'Preencha todos os campos', description: 'E-mail e senha são obrigatórios.', variant: 'destructive' });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { account_type: 'client' } },
        });
        if (signUpError) throw signUpError;
        toast({ title: 'Conta criada!', description: 'Você já pode acessar o sistema.' });
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }

      // The useEffect watching user+portalRoles handles redirect automatically
    } catch (err: any) {
      const msg = err?.message || 'Erro inesperado';
      if (msg.includes('Invalid login credentials')) {
        setError('E-mail ou senha incorretos.');
      } else if (msg.includes('User already registered')) {
        setError('Este e-mail já está cadastrado. Faça login.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast({ title: 'Informe seu e-mail', description: 'Digite seu e-mail antes de redefinir a senha.', variant: 'destructive' });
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

          <h2 className="font-display text-xl font-semibold text-foreground mb-1">
            {isSignUp ? 'Criar Conta' : 'Entrar'}
          </h2>
          <p className="text-sm text-muted-foreground mb-8">
            {isSignUp ? 'Crie sua conta para começar.' : 'Acesse sua conta para continuar.'}
          </p>

          {/* Portal selector tabs */}
          {!isSignUp && (
            <div className="flex rounded-lg border border-border bg-muted/40 p-1 mb-6">
              <button
                type="button"
                onClick={() => { setSelectedPortal('client'); setError(null); }}
                className={`flex-1 flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  selectedPortal === 'client'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
                }`}
              >
                <Building2 className="h-4 w-4" />
                Cliente
              </button>
              <button
                type="button"
                onClick={() => { setSelectedPortal('internal'); setError(null); }}
                className={`flex-1 flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  selectedPortal === 'internal'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
                }`}
              >
                <HardHat className="h-4 w-4" />
                Equipe Interna
              </button>
            </div>
          )}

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

            {portalMismatch && (
              <div className="flex items-start gap-3 p-3 rounded-lg border text-sm bg-destructive/10 border-destructive/30 text-destructive animate-shake">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  Sua conta não tem acesso ao portal <strong>{selectedPortal === 'internal' ? 'Equipe Interna' : 'Cliente'}</strong>. Selecione o portal correto e tente novamente.
                </p>
              </div>
            )}

            {error && !portalMismatch && (
              <div className="flex items-start gap-3 p-3 rounded-lg border text-sm bg-destructive/10 border-destructive/30 text-destructive animate-shake">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <Button type="submit" className="w-full gap-2" disabled={loading}>
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              ) : isSignUp ? (
                <>
                  <UserPlus className="h-4 w-4" />
                  Criar Conta
                </>
              ) : (
                <>
                  Entrar
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="text-xs text-muted-foreground text-center mt-6 space-y-2">
            <p>
              {isSignUp ? 'Já tem conta?' : 'Não tem conta?'}{' '}
              <button className="text-primary hover:underline" onClick={() => setIsSignUp(!isSignUp)}>
                {isSignUp ? 'Fazer login' : 'Criar conta'}
              </button>
            </p>
            {!isSignUp && (
              <p>
                Esqueceu a senha?{' '}
                <button className="text-primary hover:underline" onClick={handleForgotPassword}>Redefinir</button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
