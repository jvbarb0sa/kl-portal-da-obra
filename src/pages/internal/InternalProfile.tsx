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
  Shield, Bell, Activity, Monitor, Smartphone, LogOut, ExternalLink,
  FileText, AlertTriangle, FolderOpen, Clock, ChevronRight,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import ProfileEditDrawer from '@/components/profile/ProfileEditDrawer';

const companyData = {
  name: 'KL Engenharia Elétrica LTDA',
  cnpj: '56.104.172/0001-60',
  contact: 'contato@klengenharia.com.br',
};

const sessions = [
  { id: 's1', device: 'Desktop, Chrome', location: 'São Paulo, SP', lastActive: 'Agora', icon: Monitor, current: true },
  { id: 's2', device: 'iPhone 15, Safari', location: 'São Paulo, SP', lastActive: 'Há 2 horas', icon: Smartphone, current: false },
];

const activityLog = [
  { id: 'a1', action: 'Aprovou orçamento da etapa Alvenaria', project: 'Ed. Aurora Tower', time: 'Hoje, 14:32', icon: FileText },
  { id: 'a2', action: 'Adicionou comentário na atualização #12', project: 'Res. Parque Verde', time: 'Hoje, 11:05', icon: Activity },
  { id: 'a3', action: 'Sinalizou risco no cronograma', project: 'Galpão Industrial SP', time: 'Ontem, 17:48', icon: AlertTriangle },
  { id: 'a4', action: 'Enviou documento de medição', project: 'Retrofit Cj. Comercial', time: 'Ontem, 09:15', icon: FolderOpen },
  { id: 'a5', action: 'Atualizou status da etapa Estrutura Metálica', project: 'Galpão Industrial SP', time: '15/03/2026, 16:20', icon: Clock },
];

const statusMap: Record<string, { label: string; className: string }> = {
  active: { label: 'Ativo', className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-0' },
  cooling: { label: 'Esfriando', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-0' },
  risk: { label: 'Em risco', className: 'bg-red-500/10 text-red-600 dark:text-red-400 border-0' },
  completed: { label: 'Concluído', className: 'bg-muted text-muted-foreground border-0' },
};

function SectionHeader({ title, icon: Icon }: { title: string; icon: React.ElementType }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon className="h-3.5 w-3.5 text-muted-foreground/60" />
      <h2 className="text-[13px] font-semibold text-foreground uppercase tracking-wide">{title}</h2>
    </div>
  );
}

export default function InternalProfile() {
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

  const linkedProjects = getStoreProjects().map(p => {
    const projectStages = getStoreStages().filter(s => s.projectId === p.id);
    const currentStage = projectStages.find(s => s.id === p.currentStageId);
    const totalProgress = projectStages.length > 0
      ? Math.round(projectStages.reduce((sum, s) => sum + s.progress, 0) / projectStages.length)
      : 0;
    return { ...p, currentStageName: currentStage?.name ?? '-', totalProgress };
  });

  return (
    <>
      <div className="p-5 md:p-8 max-w-[1100px] space-y-8">
        {/* ── Hero Card ──────────────────────────────────────────── */}
        <div className="panel px-6 py-5">
          <div className="flex items-center gap-5">
            <div className="h-[72px] w-[72px] rounded-2xl bg-sidebar flex items-center justify-center shrink-0 overflow-hidden">
              {profileAvatar ? (
                <img src={profileAvatar} alt={profileName} className="h-full w-full object-cover" />
              ) : (
                <span className="font-mono text-xl font-bold text-sidebar-primary-foreground">{initials}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-foreground truncate">{profileName}</h1>
              <p className="text-[13px] text-muted-foreground mt-0.5">
                {profileTitle}{profileTitle && ' · '}<span className="text-muted-foreground/60">{companyData.name}</span>
              </p>
              <div className="flex items-center gap-4 mt-2">
                {profileEmail && (
                  <span className="text-[12px] text-muted-foreground/70 flex items-center gap-1">
                    <Mail className="h-3 w-3" />{profileEmail}
                  </span>
                )}
                {profilePhone && (
                  <span className="text-[12px] text-muted-foreground/70 flex items-center gap-1">
                    <Phone className="h-3 w-3" />{profilePhone}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted/50">
                <Shield className="h-3 w-3 text-muted-foreground/60" />
                <span className="text-[11px] font-medium text-muted-foreground">Administrador</span>
              </div>
              <Button size="sm" onClick={() => setEditOpen(true)} className="shrink-0">
                <Pencil className="h-3.5 w-3.5 mr-1.5" />
                Editar perfil
              </Button>
            </div>
          </div>
        </div>

        {/* ── Two-column layout ──────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">

          {/* ── Main column ──────────────────────────────────────── */}
          <div className="space-y-8">
            {/* Projetos Vinculados */}
            <section>
              <SectionHeader title="Projetos Vinculados" icon={Briefcase} />
              <div className="panel divide-y divide-border">
                {linkedProjects.map(p => {
                  const status = statusMap[p.status] ?? { label: p.status, className: 'bg-muted text-muted-foreground border-0' };
                  return (
                    <div
                      key={p.id}
                      className="group flex items-center gap-4 px-4 py-3.5 cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => navigate(`/internal/projects/${p.id}`)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-[13px] font-medium text-foreground truncate">{p.name}</p>
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-[18px] font-medium shrink-0 ${status.className}`}>
                            {status.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-muted-foreground/60">{p.currentStageName}</span>
                          <div className="flex items-center gap-2 flex-1 max-w-[200px]">
                            <Progress value={p.totalProgress} className="h-1 flex-1" />
                            <span className="text-[11px] text-muted-foreground tabular-nums">{p.totalProgress}%</span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors shrink-0" />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Atividade Recente */}
            <section>
              <SectionHeader title="Atividade Recente" icon={Activity} />
              <div className="panel">
                {activityLog.map((a, i) => (
                  <div key={a.id} className={`flex items-start gap-3 px-4 py-3 ${i > 0 ? 'border-t border-border/50' : ''}`}>
                    <div className="h-6 w-6 rounded-md bg-muted/50 flex items-center justify-center shrink-0 mt-0.5">
                      <a.icon className="h-3 w-3 text-muted-foreground/60" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] text-foreground leading-snug">{a.action}</p>
                      <p className="text-[11px] text-muted-foreground/50 mt-0.5">{a.project} · {a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ── Secondary column ─────────────────────────────────── */}
          <div className="space-y-6">
            {/* Empresa */}
            <section>
              <SectionHeader title="Empresa" icon={Building2} />
              <div className="panel px-4 py-3.5 space-y-3">
                {[
                  { label: 'Razão Social', value: companyData.name },
                  { label: 'CNPJ', value: companyData.cnpj },
                  { label: 'Contato', value: companyData.contact },
                ].map(item => (
                  <div key={item.label}>
                    <p className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">{item.label}</p>
                    <p className="text-[13px] text-foreground mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Notificações */}
            <section>
              <SectionHeader title="Notificações" icon={Bell} />
              <div className="panel px-4">
                {[
                  { key: 'updates' as const, label: 'Atualizações de projetos', desc: 'Novas atualizações e comentários' },
                  { key: 'alerts' as const, label: 'Alertas de risco', desc: 'Projetos que entrarem em risco' },
                  { key: 'documents' as const, label: 'Novos documentos', desc: 'Documentos enviados pela equipe' },
                ].map((item, i) => (
                  <div key={item.key} className={`flex items-center justify-between py-3 ${i > 0 ? 'border-t border-border/50' : ''}`}>
                    <div>
                      <p className="text-[13px] text-foreground">{item.label}</p>
                      <p className="text-[11px] text-muted-foreground/50 mt-0.5">{item.desc}</p>
                    </div>
                    <Switch
                      checked={notifications[item.key]}
                      onCheckedChange={checked => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Segurança */}
            <section>
              <SectionHeader title="Segurança" icon={Lock} />
              <div className="panel px-4 py-4 space-y-4">
                <form onSubmit={handleChangePassword} className="space-y-2.5">
                  <div className="space-y-1">
                    <Label htmlFor="new-password" className="text-[11px] text-muted-foreground/60">Nova senha</Label>
                    <Input id="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••" className="h-8 text-[13px]" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="confirm-password" className="text-[11px] text-muted-foreground/60">Confirmar</Label>
                    <Input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" className="h-8 text-[13px]" />
                  </div>
                  <Button type="submit" size="sm" variant="outline" className="w-full h-8 text-[12px]">Alterar Senha</Button>
                </form>

                <div className="border-t border-border/50 pt-3 space-y-2">
                  <p className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">Sessões ativas</p>
                  {sessions.map(s => (
                    <div key={s.id} className="flex items-center gap-2.5 py-1">
                      <s.icon className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] text-foreground truncate">
                          {s.device}
                          {s.current && <span className="text-[10px] text-muted-foreground/50 ml-1">(atual)</span>}
                        </p>
                        <p className="text-[10px] text-muted-foreground/40">{s.location} · {s.lastActive}</p>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full h-7 text-[11px] text-muted-foreground hover:text-destructive"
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

      <ProfileEditDrawer open={editOpen} onOpenChange={setEditOpen} storageBucket="avatars" />
    </>
  );
}
