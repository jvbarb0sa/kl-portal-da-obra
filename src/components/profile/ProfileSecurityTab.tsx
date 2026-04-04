import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Lock, LogOut, Mail, Monitor, Shield, Smartphone, Trash2 } from 'lucide-react';
import { SectionCard, SectionTitle } from './ProfileAccountTab';

const sessions = [
  { id: 's1', browser: 'Chrome', device: 'Desktop', lastActive: 'Agora', icon: Monitor, current: true },
  { id: 's2', browser: 'Safari', device: 'iPhone 14', lastActive: 'Há 4 horas', icon: Smartphone, current: false },
];

interface ProfileSecurityTabProps {
  profileEmail: string;
}

export function ProfileSecurityTab({ profileEmail }: ProfileSecurityTabProps) {
  const { toast } = useToast();
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) { toast({ title: 'Preencha todos os campos', variant: 'destructive' }); return; }
    if (newPassword.length < 6) { toast({ title: 'A nova senha deve ter pelo menos 6 caracteres', variant: 'destructive' }); return; }
    if (newPassword !== confirmPassword) { toast({ title: 'As senhas não coincidem', variant: 'destructive' }); return; }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) { toast({ title: 'Erro ao alterar senha', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Senha alterada com sucesso' });
    setNewPassword(''); setConfirmPassword(''); setPasswordDialogOpen(false);
  };

  return (
    <>
      <div className="space-y-6">
        <SectionCard>
          <SectionTitle>Acesso</SectionTitle>
          <p className="text-muted-foreground text-[13px] mt-1 mb-5">Gerencie suas credenciais de acesso.</p>
          <div className="space-y-0">
            <div className="flex items-center justify-between py-3.5 border-b border-border/50">
              <div className="flex items-center gap-3">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">Senha</p>
                  <p className="text-xs text-muted-foreground/70">Última alteração: nunca</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => setPasswordDialogOpen(true)}>Alterar senha</Button>
            </div>
            <div className="flex items-center justify-between py-3.5 border-b border-border/50">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">E-mail de acesso</p>
                  <p className="text-xs text-muted-foreground/70">{profileEmail}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>Alterar E-mail</Button>
            </div>
            <div className="flex items-center justify-between py-3.5">
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">Autenticação 2FA</p>
                  <p className="text-xs text-muted-foreground/70">Não habilitado</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>Habilitar</Button>
            </div>
          </div>
        </SectionCard>

        <SectionCard>
          <SectionTitle>Dispositivos conectados</SectionTitle>
          <p className="text-muted-foreground text-[13px] mt-1 mb-5">Sessões ativas na sua conta.</p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-2 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">Navegador</th>
                  <th className="text-left py-2 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">Dispositivo</th>
                  <th className="text-left py-2 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">Status</th>
                  <th className="text-right py-2 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">Ação</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map(s => (
                  <tr key={s.id} className="border-b border-border/30">
                    <td className="py-3 text-[13px] font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <s.icon className="h-4 w-4 text-muted-foreground" />
                        {s.browser}
                      </div>
                    </td>
                    <td className="py-3 text-[13px] text-muted-foreground">{s.device}</td>
                    <td className="py-3">
                      {s.current ? (
                        <span className="bg-status-success/10 text-status-success rounded-md px-2.5 py-0.5 text-xs font-semibold">Dispositivo atual</span>
                      ) : (
                        <span className="text-xs text-muted-foreground/70">{s.lastActive}</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {!s.current && (
                        <button
                          onClick={() => toast({ title: 'Sessão encerrada' })}
                          className="transition-colors bg-transparent border-none cursor-pointer text-destructive text-[13px] font-medium"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {sessions.filter(s => !s.current).length > 0 && (
            <div className="pt-4">
              <button
                className="flex items-center gap-1.5 transition-colors bg-transparent border-none text-[13px] font-semibold text-destructive cursor-pointer"
                onClick={() => toast({ title: 'Todas as sessões foram encerradas' })}
              >
                <LogOut className="h-3.5 w-3.5" />Encerrar outras sessões
              </button>
            </div>
          )}
        </SectionCard>
      </div>

      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent className="sm:max-w-[360px]">
          <DialogHeader>
            <DialogTitle>Alterar senha</DialogTitle>
            <DialogDescription>Defina uma nova senha para sua conta.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePassword} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-pw" className="text-xs">Nova senha</Label>
              <Input id="new-pw" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-pw" className="text-xs">Confirmar senha</Label>
              <Input id="confirm-pw" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••" />
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="ghost" onClick={() => setPasswordDialogOpen(false)}>Cancelar</Button>
              <Button type="submit">Salvar senha</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
