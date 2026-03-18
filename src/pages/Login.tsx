import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building2, ArrowRight } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'client' | 'internal'>('client');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'client') {
      navigate('/client/projects');
    } else {
      navigate('/internal/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-card border-r border-border items-center justify-center p-16">
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center">
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <span className="font-display text-lg font-semibold text-foreground tracking-tight">KL</span>
              <span className="mx-2 text-muted-foreground">|</span>
              <span className="font-display text-base text-muted-foreground">Hub da Obra</span>
            </div>
          </div>
          <h1 className="font-display text-3xl font-semibold text-foreground tracking-tight mb-4">
            Centro de controle da sua obra.
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            Acompanhe cada etapa do seu projeto com transparência total. Documentos, atualizações e prazos — tudo em um único lugar.
          </p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="h-9 w-9 rounded-lg gradient-primary flex items-center justify-center">
              <Building2 className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display text-base font-semibold text-foreground">KL | Hub da Obra</span>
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

          <p className="text-xs text-muted-foreground text-center mt-6">
            Esqueceu a senha?{' '}
            <button className="text-primary hover:underline">Redefinir</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
