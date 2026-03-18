import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getUserByToken, activateUser } from '@/stores/userStore';
import { useProjectStore } from '@/stores/projectStore';
import { clients } from '@/data/mock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Building2, FolderKanban } from 'lucide-react';
import logoDark from '@/assets/logo-dark.svg';

const Activate = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { projects } = useProjectStore();

  const token = params.get('token') || '';
  const user = getUserByToken(token);

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <div className="panel p-8 max-w-sm text-center">
          <h1 className="font-display text-lg font-semibold text-foreground mb-2">Link inválido</h1>
          <p className="text-sm text-muted-foreground mb-4">
            Este convite não é válido ou já foi utilizado.
          </p>
          <Button variant="outline" onClick={() => navigate('/login')}>Ir para Login</Button>
        </div>
      </div>
    );
  }

  if (user.status !== 'invited') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <div className="panel p-8 max-w-sm text-center">
          <CheckCircle className="h-10 w-10 text-primary mx-auto mb-3" />
          <h1 className="font-display text-lg font-semibold text-foreground mb-2">Conta já ativada</h1>
          <p className="text-sm text-muted-foreground mb-4">
            Sua conta já foi ativada. Faça login para continuar.
          </p>
          <Button onClick={() => navigate('/login')}>Ir para Login</Button>
        </div>
      </div>
    );
  }

  const client = clients.find(c => c.id === user.companyId);
  const linkedProjects = projects.filter(p => user.projectIds.includes(p.id));

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) {
      toast({ title: 'Preencha todos os campos', variant: 'destructive' });
      return;
    }
    if (password.length < 6) {
      toast({ title: 'A senha deve ter pelo menos 6 caracteres', variant: 'destructive' });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: 'As senhas não coincidem', variant: 'destructive' });
      return;
    }
    activateUser(user.id, { name, role, password });
    toast({ title: 'Conta ativada com sucesso!', description: 'Agora você pode fazer login.' });
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <img src={logoDark} alt="Logo" className="h-10" />
          <span className="text-muted-foreground text-lg">|</span>
          <span className="font-display text-base text-muted-foreground">Hub da Obra</span>
        </div>

        <h1 className="font-display text-xl font-semibold text-foreground mb-1">Ativar Conta</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Complete seus dados para acessar o portal.
        </p>

        {/* Company & projects info */}
        <div className="panel p-4 mb-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
              <Building2 className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Empresa</p>
              <p className="text-sm font-medium text-foreground">{client?.company || user.company}</p>
            </div>
          </div>
          {linkedProjects.length > 0 && (
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center mt-0.5">
                <FolderKanban className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Projetos vinculados</p>
                {linkedProjects.map(p => (
                  <p key={p.id} className="text-sm font-medium text-foreground">{p.name}</p>
                ))}
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleActivate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome completo</Label>
            <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome completo" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Cargo</Label>
            <Input id="role" value={role} onChange={e => setRole(e.target.value)} placeholder="Ex: Diretor, Gerente..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar senha</Label>
            <Input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repita a senha" />
          </div>
          <Button type="submit" className="w-full">Ativar Conta</Button>
        </form>
      </div>
    </div>
  );
};

export default Activate;
