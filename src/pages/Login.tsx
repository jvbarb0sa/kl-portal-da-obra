import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { getUserByEmail, recordAccess } from '@/stores/userStore';
import logoDark from '@/assets/logo-dark.svg';
import logoWhite from '@/assets/logo-white.svg';

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'client' | 'internal'>('client');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'internal') {
      navigate('/internal/dashboard');
      return;
    }
    // Client login — validate against userStore
    const user = getUserByEmail(email);
    if (!user) {
      toast({ title: 'Usuário não encontrado', description: 'Apenas usuários convidados podem acessar.', variant: 'destructive' });
      return;
    }
    if (user.status === 'invited') {
      toast({ title: 'Conta não ativada', description: 'Verifique seu e-mail para o link de ativação.', variant: 'destructive' });
      return;
    }
    if (user.status === 'suspended') {
      toast({ title: 'Acesso suspenso', description: 'Entre em contato com a equipe responsável.', variant: 'destructive' });
      return;
    }
    if (user.status === 'revoked') {
      toast({ title: 'Acesso revogado', description: 'Seu acesso foi revogado.', variant: 'destructive' });
      return;
    }
    recordAccess(email);
    navigate('/client/projects');
    if (!user) {
      toast({ title: 'Usuário não encontrado', description: 'Apenas usuários convidados podem acessar.', variant: 'destructive' });
      return;
    }
    if (user.status === 'invited') {
      toast({ title: 'Conta não ativada', description: 'Verifique seu e-mail para o link de ativação.', variant: 'destructive' });
      return;
    }
    if (user.status === 'suspended') {
      toast({ title: 'Acesso suspenso', description: 'Entre em contato com a equipe responsável.', variant: 'destructive' });
      return;
    }
    if (user.status === 'revoked') {
      toast({ title: 'Acesso revogado', description: 'Seu acesso foi revogado.', variant: 'destructive' });
      return;
    }
    recordAccess(email);
    navigate('/client/projects');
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

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-card border-r border-border items-center justify-center p-16">
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <img src={logoDark} alt="Logo" className="h-12" />
            <span className="text-muted-foreground text-lg">|</span>
            <span className="font-display text-base text-muted-foreground">Hub da Obra</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-foreground tracking-tight mb-4">
            Centro de controle da sua obra.
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            Acompanhe cada etapa do seu projeto. Acesse documentos, prazos e atualizações em um só lugar.
          </p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <img src={logoDark} alt="Logo" className="h-10" />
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
            <Button type="submit" className="w-full gap-2">
              Entrar
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {role === 'client' && (
            <>
              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">ou</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full gap-3"
                onClick={() => navigate('/client/projects')}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Entrar com Google
              </Button>
            </>
          )}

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
