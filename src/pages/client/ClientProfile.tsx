import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import {
  Briefcase, Building2, Lock, Pencil, Mail, Phone,
  Shield, Bell, Activity, Monitor, Smartphone, LogOut,
  FileText, FolderOpen, Clock, Eye, ChevronRight, Calendar,
  KeyRound, History,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import ProfileEditDrawer from '@/components/profile/ProfileEditDrawer';

const companyData = {
  name: 'Almeida Incorporações',
  cnpj: '98.765.432/0001-10',
  contact: 'contato@almeidainc.com.br',
};

const sessions = [
  { id: 's1', device: 'Desktop, Chrome', location: 'Rio de Janeiro, RJ', lastActive: 'Agora', icon: Monitor, current: true },
  { id: 's2', device: 'iPhone 14, Safari', location: 'Rio de Janeiro, RJ', lastActive: 'Há 4 horas', icon: Smartphone, current: false },
];

const activityLog = [
  { id: 'a1', action: 'Visualizou atualização da Alvenaria', project: 'Ed. Aurora Tower', time: 'Hoje, 10:15', icon: Eye },
  { id: 'a2', action: 'Comentou na atualização #1', project: 'Ed. Aurora Tower', time: 'Hoje, 10:20', icon: Activity },
  { id: 'a3', action: 'Baixou documento Contrato Aurora Tower', project: 'Ed. Aurora Tower', time: 'Ontem, 16:30', icon: FileText },
  { id: 'a4', action: 'Acessou documentos do projeto', project: 'Retrofit Cj. Comercial', time: 'Ontem, 09:00', icon: FolderOpen },
  { id: 'a5', action: 'Visualizou cronograma geral', project: 'Ed. Aurora Tower', time: '15/03/2026, 14:45', icon: Clock },
];

const statusMap: Record<string, { label: string; className: string }> = {
  active: { label: 'Ativo', className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-0' },
  cooling: { label: 'Esfriando', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-0' },
  risk: { label: 'Em risco', className: 'bg-red-500/10 text-red-600 dark:text-red-400 border-0' },
  completed: { label: 'Concluído', className: 'bg-muted text-muted-foreground border-0' },
};

export default function ClientProfile() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const profileName = profile?.full_name || user?.user_metadata?.full_name || '';
  const profileTitle = profile?.title || user?.user_metadata?.title || '';
  const profileAvatar = profile?.avatar_url || null;
  const profileEmail = user?.email || '';
  const profilePhone = profile?.phone || '';
  const initials = profileName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  const [editOpen, setEditOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notifications, setNotifications] = useState({ updates: true, alerts: true, documents: false });

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) { toast({ title: 'Preencha todos os campos', variant: 'destructive' }); return; }
    if (newPassword.length < 6) { toast({ title: 'A nova senha deve ter pelo menos 6 caracteres', variant: 'destructive' }); return; }
    if (newPassword !== confirmPassword) { toast({ title: 'As senhas não coincidem', variant: 'destructive' }); return; }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) { toast({ title: 'Erro ao alterar senha', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Senha alterada com sucesso' });
    setNewPassword('');
    setConfirmPassword('');
  };

  const linkedProjects = getStoreProjects().filter(p => p.clientId === 'c1').map(p => {
    const projectStages = getStoreStages().filter(s => s.projectId === p.id);
    const currentStage = projectStages.find(s => s.id === p.currentStageId);
    const totalProgress = projectStages.length > 0
      ? Math.round(projectStages.reduce((sum, s) => sum + s.progress, 0) / projectStages.length)
      : 0;
    return { ...p, currentStageName: currentStage?.name ?? '-', totalProgress, deadline: p.deadline };
  });

  const activeNotifications = Object.values(notifications).filter(Boolean).length;

  return (
    <>
      <div className="p-5 md:p-8 max-w-[1100px] space-y-6">
        {/* ── HERO ─────────────────────────────────────────────────── */}
        <div className="panel">
          <div className="px-6 py-5 flex items-center gap-5">
            <div className="h-[68px] w-[68px] rounded-2xl bg-sidebar flex items-center justify-center shrink-0 overflow-hidden">
              {profileAvatar ? (
                <img src={profileAvatar} alt={profileName} className="h-full w-full object-cover" />
              ) : (
                <span className="font-mono text-xl font-bold text-sidebar-primary-foreground">{initials}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold text-foreground truncate">{profileName}</h1>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-[18px] font-medium bg-muted/50 text-muted-foreground border-0 shrink-0">
                  <Shield className="h-2.5 w-2.5 mr-1" />Cliente
                </Badge>
              </div>
              <p className="text-[13px] text-muted-foreground mt-0.5">
                {profileTitle}{profileTitle && ' · '}<span className="text-muted-foreground/60">{companyData.name}</span>
              </p>
              <div className="flex items-center gap-4 mt-1.5">
                {profileEmail && (
                  <span className="text-[12px] text-muted-foreground/60 flex items-center gap-1">
                    <Mail className="h-3 w-3" />{profileEmail}
                  </span>
                )}
                {profilePhone && (
                  <span className="text-[12px] text-muted-foreground/60 flex items-center gap-1">
                    <Phone className="h-3 w-3" />{profilePhone}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" variant="outline" onClick={() => {
                const el = document.getElementById('security-section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}>
                <KeyRound className="h-3.5 w-3.5 mr-1.5" />
                Segurança
              </Button>
              <Button size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="h-3.5 w-3.5 mr-1.5" />
                Editar perfil
              </Button>
            </div>
          </div>

          {/* Summary strip */}
          <div className="border-t border-border/50 px-6 py-2.5 flex items-center gap-8">
            <div className="flex items-center gap-1.5">
              <Briefcase className="h-3 w-3 text-muted-foreground/40" />
              <span className="text-[12px] text-muted-foreground">
                <span className="font-semibold text-foreground tabular-nums">{linkedProjects.length}</span> obra{linkedProjects.length !== 1 && 's'} vinculada{linkedProjects.length !== 1 && 's'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bell className="h-3 w-3 text-muted-foreground/40" />
              <span className="text-[12px] text-muted-foreground">
                <span className="font-semibold text-foreground tabular-nums">{activeNotifications}</span> notificação{activeNotifications !== 1 && 'ões'} ativa{activeNotifications !== 1 && 's'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-muted-foreground/40" />
              <span className="text-[12px] text-muted-foreground">Último acesso: <span className="text-foreground">Agora</span></span>
            </div>
          </div>
        </div>

        {/* ── MAIN GRID ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">

          {/* ── Left column ──────────────────────────────────────── */}
          <div className="space-y-6">

            {/* Projetos Vinculados */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="h-3.5 w-3.5 text-muted-foreground/50" />
                <h2 className="text-[13px] font-semibold text-foreground uppercase tracking-wide">Projetos Vinculados</h2>
                <span className="text-[11px] text-muted-foreground/40 ml-auto tabular-nums">{linkedProjects.length} projeto{linkedProjects.length !== 1 && 's'}</span>
              </div>

              {linkedProjects.length === 0 ? (
                <div className="panel px-6 py-10 text-center">
                  <Briefcase className="h-8 w-8 text-muted-foreground/20 mx-auto mb-3" />
                  <p className="text-[13px] text-muted-foreground">Nenhum projeto vinculado à sua conta.</p>
                  <p className="text-[11px] text-muted-foreground/50 mt-1">Quando um projeto for associado, ele aparecerá aqui.</p>
                </div>
              ) : (
                <div className="panel divide-y divide-border/50">
                  {linkedProjects.map(p => {
                    const status = statusMap[p.status] ?? { label: p.status, className: 'bg-muted text-muted-foreground border-0' };
                    return (
                      <div
                        key={p.id}
                        className="group flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-muted/30 transition-colors"
                        onClick={() => navigate(`/client/projects/${p.id}`)}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <p className="text-[14px] font-semibold text-foreground truncate">{p.name}</p>
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-[18px] font-medium shrink-0 ${status.className}`}>
                              {status.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-[11px] text-muted-foreground/60 shrink-0">{p.currentStageName}</span>
                            <div className="flex items-center gap-2 flex-1 max-w-[220px]">
                              <Progress value={p.totalProgress} className="h-1.5 flex-1" />
                              <span className="text-[11px] font-medium text-muted-foreground tabular-nums">{p.totalProgress}%</span>
                            </div>
                            <span className="text-[10px] text-muted-foreground/40 flex items-center gap-1 shrink-0">
                              <Calendar className="h-2.5 w-2.5" />
                              {p.deadline}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/20 group-hover:text-muted-foreground/50 transition-colors shrink-0" />
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Atividade Recente */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Activity className="h-3.5 w-3.5 text-muted-foreground/50" />
                <h2 className="text-[13px] font-semibold text-foreground uppercase tracking-wide">Atividade Recente</h2>
              </div>
              <div className="panel">
                {activityLog.slice(0, 5).map((a, i) => (
                  <div key={a.id} className={`flex items-start gap-3 px-5 py-3 ${i > 0 ? 'border-t border-border/30' : ''}`}>
                    <div className="h-7 w-7 rounded-lg bg-muted/40 flex items-center justify-center shrink-0 mt-0.5">
                      <a.icon className="h-3.5 w-3.5 text-muted-foreground/50" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-foreground leading-snug">{a.action}</p>
                      <p className="text-[11px] text-muted-foreground/40 mt-0.5">{a.project} · {a.time}</p>
                    </div>
                  </div>
                ))}
                <div className="border-t border-border/30 px-5 py-2.5">
                  <button className="text-[12px] font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
                    <History className="h-3 w-3" />
                    Ver histórico completo
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* ── Right column ─────────────────────────────────────── */}
          <div className="space-y-5">

            {/* Empresa */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="h-3.5 w-3.5 text-muted-foreground/50" />
                <h2 className="text-[13px] font-semibold text-foreground uppercase tracking-wide">Empresa</h2>
              </div>
              <div className="panel px-4 py-3 space-y-2.5">
                {[
                  { label: 'Razão Social', value: companyData.name },
                  { label: 'CNPJ', value: companyData.cnpj },
                  { label: 'Contato', value: companyData.contact },
                ].map(item => (
                  <div key={item.label}>
                    <p className="text-[10px] text-muted-foreground/40 uppercase tracking-wider font-medium">{item.label}</p>
                    <p className="text-[13px] text-foreground">{item.value}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Notificações */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Bell className="h-3.5 w-3.5 text-muted-foreground/50" />
                <h2 className="text-[13px] font-semibold text-foreground uppercase tracking-wide">Notificações</h2>
              </div>
              <div className="panel px-4">
                {[
                  { key: 'updates' as const, label: 'Atualizações de projetos' },
                  { key: 'alerts' as const, label: 'Alertas de risco' },
                  { key: 'documents' as const, label: 'Novos documentos' },
                ].map((item, i) => (
                  <div key={item.key} className={`flex items-center justify-between py-2.5 ${i > 0 ? 'border-t border-border/30' : ''}`}>
                    <p className="text-[13px] text-foreground">{item.label}</p>
                    <Switch
                      checked={notifications[item.key]}
                      onCheckedChange={checked => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Segurança & Sessões */}
            <section id="security-section">
              <div className="flex items-center gap-2 mb-3">
                <Lock className="h-3.5 w-3.5 text-muted-foreground/50" />
                <h2 className="text-[13px] font-semibold text-foreground uppercase tracking-wide">Segurança</h2>
              </div>
              <div className="panel px-4 py-3.5 space-y-3.5">
                <form onSubmit={handleChangePassword} className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor="new-password" className="text-[10px] text-muted-foreground/50">Nova senha</Label>
                      <Input id="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••" className="h-8 text-[13px]" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="confirm-password" className="text-[10px] text-muted-foreground/50">Confirmar</Label>
                      <Input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••" className="h-8 text-[13px]" />
                    </div>
                  </div>
                  <Button type="submit" size="sm" variant="outline" className="w-full h-7 text-[11px]">Alterar Senha</Button>
                </form>

                <div className="border-t border-border/30 pt-3 space-y-1.5">
                  <p className="text-[10px] text-muted-foreground/40 uppercase tracking-wider font-medium mb-2">Sessões ativas</p>
                  {sessions.map(s => (
                    <div key={s.id} className="flex items-center gap-2 py-1">
                      <s.icon className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] text-foreground truncate">
                          {s.device}
                          {s.current && <span className="text-[10px] text-primary/60 ml-1">(atual)</span>}
                        </p>
                        <p className="text-[10px] text-muted-foreground/30">{s.location} · {s.lastActive}</p>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full h-7 text-[11px] text-muted-foreground/60 hover:text-destructive mt-1"
                    onClick={() => toast({ title: 'Todas as sessões foram encerradas' })}
                  >
                    <LogOut className="h-3 w-3 mr-1" />
                    Encerrar outras sessões
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      <ProfileEditDrawer open={editOpen} onOpenChange={setEditOpen} />
    </>
  );
}
