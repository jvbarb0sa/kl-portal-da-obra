import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import {
  Briefcase, Building2, Lock, Pencil,
  Shield, Bell, Activity, Monitor, Smartphone, LogOut, ExternalLink,
  FileText, FolderOpen, Clock, Eye,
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

/* ── Section wrapper — no card chrome ─────────────────────────── */
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <motion.section variants={fadeUp}>
      <div className="flex items-center gap-2 mb-4">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold text-foreground tracking-tight">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}

export default function ClientProfile() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const profileName = profile?.full_name || user?.user_metadata?.full_name || '';
  const profileTitle = profile?.title || user?.user_metadata?.title || '';
  const profileAvatar = profile?.avatar_url || null;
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
    return { ...p, currentStageName: currentStage?.name ?? '-', totalProgress };
  });

  return (
    <>
      <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-10">
        {/* ── Profile Header ─────────────────────────────────────── */}
        <motion.div
          className="flex items-center gap-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="h-16 w-16 rounded-2xl bg-sidebar flex items-center justify-center shrink-0 overflow-hidden">
            {profileAvatar ? (
              <img src={profileAvatar} alt={profileName} className="h-full w-full object-cover" />
            ) : (
              <span className="font-mono text-lg font-bold text-sidebar-primary-foreground">{initials}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-semibold text-foreground truncate">{profileName}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {profileTitle}{profileTitle && ' · '}<span className="text-muted-foreground/70">{companyData.name}</span>
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)} className="shrink-0">
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Editar perfil
          </Button>
        </motion.div>

        {/* ── Grid sections ──────────────────────────────────────── */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          {/* Row 1 */}
          <Section title="Empresa" icon={Building2}>
            <div className="space-y-3">
              {[
                { label: 'Razão Social', value: companyData.name },
                { label: 'CNPJ', value: companyData.cnpj },
                { label: 'Contato', value: companyData.contact },
              ].map(item => (
                <div key={item.label}>
                  <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wider">{item.label}</p>
                  <p className="text-sm text-foreground mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Segurança" icon={Lock}>
            <div className="space-y-5">
              <form onSubmit={handleChangePassword} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="new-password" className="text-xs text-muted-foreground">Nova senha</Label>
                  <Input id="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password" className="text-xs text-muted-foreground">Confirmar nova senha</Label>
                  <Input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" />
                </div>
                <Button type="submit" size="sm" variant="outline" className="w-full">Alterar Senha</Button>
              </form>

              <div className="space-y-2.5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Sessões ativas</p>
                {sessions.map(s => (
                  <div key={s.id} className="flex items-center gap-3 py-1.5">
                    <s.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">
                        {s.device}
                        {s.current && <span className="text-[10px] text-muted-foreground ml-1.5">(atual)</span>}
                      </p>
                      <p className="text-[11px] text-muted-foreground/70">{s.location} · {s.lastActive}</p>
                    </div>
                  </div>
                ))}
                <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-destructive" onClick={() => toast({ title: 'Todas as sessões foram encerradas' })}>
                  <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  Encerrar outras sessões
                </Button>
              </div>
            </div>
          </Section>

          {/* Row 2 */}
          <Section title="Projetos Vinculados" icon={Briefcase}>
            <div className="space-y-1">
              {linkedProjects.map(p => {
                const status = statusMap[p.status] ?? { label: p.status, className: 'bg-muted text-muted-foreground border-0' };
                return (
                  <div
                    key={p.id}
                    className="group flex items-center gap-3 py-3 -mx-2 px-2 rounded-lg hover:bg-muted/40 transition-colors cursor-pointer"
                    onClick={() => navigate(`/client/projects/${p.id}`)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 font-medium ${status.className}`}>
                          {status.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2.5 mt-1.5">
                        <Progress value={p.totalProgress} className="h-1 flex-1" />
                        <span className="text-[11px] text-muted-foreground tabular-nums w-8 text-right">{p.totalProgress}%</span>
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors shrink-0" />
                  </div>
                );
              })}
            </div>
          </Section>

          <Section title="Notificações" icon={Bell}>
            <div className="space-y-1">
              {[
                { key: 'updates' as const, label: 'Atualizações de projetos', desc: 'Novas atualizações e comentários' },
                { key: 'alerts' as const, label: 'Alertas de risco', desc: 'Projetos que entrarem em risco' },
                { key: 'documents' as const, label: 'Novos documentos', desc: 'Documentos enviados pela equipe' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm text-foreground">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground/70 mt-0.5">{item.desc}</p>
                  </div>
                  <Switch
                    checked={notifications[item.key]}
                    onCheckedChange={checked => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                  />
                </div>
              ))}
            </div>
          </Section>

          {/* Row 3 */}
          <Section title="Atividade Recente" icon={Activity}>
            <div className="space-y-0">
              {activityLog.map(a => (
                <div key={a.id} className="flex items-start gap-3 py-2.5">
                  <a.icon className="h-3.5 w-3.5 text-muted-foreground/60 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground leading-snug">{a.action}</p>
                    <p className="text-[11px] text-muted-foreground/60 mt-0.5">{a.project} · {a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Permissões" icon={Shield}>
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 mt-0.5">
                <Shield className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Cliente</p>
                <p className="text-[12px] text-muted-foreground/70 mt-0.5 leading-relaxed">
                  Acesso de leitura aos projetos vinculados, documentos, cronograma e atualizações.
                </p>
              </div>
            </div>
          </Section>
        </motion.div>
      </div>

      <ProfileEditDrawer open={editOpen} onOpenChange={setEditOpen} />
    </>
  );
}
