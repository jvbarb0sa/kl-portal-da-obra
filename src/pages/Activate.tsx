import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, AlertTriangle, Building2, FolderKanban } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { findUserByToken, activateUserByToken } from '@/stores/userStore';
import { getStoreClients } from '@/stores/clientStore';
import { getStoreProjects } from '@/stores/projectStore';
import type { SystemUser } from '@/types';
import logoDark from '@/assets/logo-dark.svg';

const Activate = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [invalidToken, setInvalidToken] = useState(false);
  const [userData, setUserData] = useState<SystemUser | null>(null);

  useEffect(() => {
    if (!token) { setInvalidToken(true); return; }
    const user = findUserByToken(token);
    if (!user || user.status !== 'invited') { setInvalidToken(true); return; }
    setName(user.name);
    setRole(user.role);
    setUserData(user);
  }, [token]);

  const company = userData ? getStoreClients().find((c) => c.id === userData.companyId) : null;
  const linkedProjects = userData ? getStoreProjects().filter((p) => userData.projectIds.includes(p.id)) : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({ title: 'Nome obrigatório', description: 'Informe seu nome completo.', variant: 'destructive' });
      return;
    }
    if (password.length < 6) {
      toast({ title: 'Senha muito curta', description: 'A senha deve ter no mínimo 6 caracteres.', variant: 'destructive' });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: 'Senhas não coincidem', description: 'Confirme a senha corretamente.', variant: 'destructive' });
      return;
    }

    const result = activateUserByToken(token, { name, role, password });
    if (!result) {
      toast({ title: 'Erro na ativação', description: 'Token inválido ou já utilizado.', variant: 'destructive' });
      return;
    }

    toast({ title: 'Conta ativada!', description: 'Faça login para acessar o sistema.' });
    navigate('/login');
  };

  if (invalidToken) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <div className="text-center max-w-sm space-y-4">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
          <h1 className="font-display text-xl font-semibold text-foreground">Convite inválido</h1>
          <p className="text-sm text-muted-foreground">Este link de ativação é inválido ou já foi utilizado.</p>
          <Button onClick={() => navigate('/login')}>Ir para o login</Button>
        </div>
      </div>
    );
  }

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
            Ative sua conta.
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            Você foi convidado para acessar o sistema. Complete os dados abaixo para ativar sua conta.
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

          <h2 className="font-display text-xl font-semibold text-foreground mb-1">Ativar Conta</h2>
          <p className="text-sm text-muted-foreground mb-6">Confirme seus dados e crie sua senha.</p>

          {/* Context: company & projects */}
          {company && (
            <div className="border border-border rounded-lg p-4 mb-6 space-y-3 bg-muted/30">
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Empresa:</span>
                <span className="font-medium text-foreground">{company.company}</span>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <FolderKanban className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <span className="text-muted-foreground">Obras vinculadas:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {linkedProjects.map((p) => (
                      <span key={p.id} className="inline-flex px-1.5 py-0.5 rounded bg-muted text-xs font-mono-data">
                        {p.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="activate-name">Nome completo</Label>
              <Input id="activate-name" placeholder="Seu nome completo" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="activate-role">Cargo</Label>
              <Input id="activate-role" placeholder="Ex: Diretor, Engenheiro" value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="activate-password">Senha</Label>
              <Input id="activate-password" type="password" placeholder="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="activate-confirm">Confirmar senha</Label>
              <Input id="activate-confirm" type="password" placeholder="Repita a senha" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            <Button type="submit" className="w-full gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Ativar conta
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Já possui conta?{' '}
            <button className="text-primary hover:underline" onClick={() => navigate('/login')}>Fazer login</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Activate;
