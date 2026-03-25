import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import {
  Briefcase, Building2, Lock, Pencil, Camera,
  Shield, Bell, Activity, Monitor, Smartphone, LogOut, ExternalLink,
  FileText, AlertTriangle, FolderOpen, Clock,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { getStoreProjects, getStoreStages } from '@/stores/projectStore';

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

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  active: { label: 'Ativo', variant: 'default' },
  cooling: { label: 'Esfriando', variant: 'secondary' },
  risk: { label: 'Em risco', variant: 'destructive' },
  completed: { label: 'Concluído', variant: 'outline' },
};

export default function InternalProfile() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, profile, refreshProfile } = useAuth();

  const profileName = profile?.full_name || user?.user_metadata?.full_name || '';
  const profileTitle = profile?.title || user?.user_metadata?.title || '';
  const profilePhone = profile?.phone || '';
  const profileEmail = user?.email || '';
  const profileAvatar = profile?.avatar_url || null;
  const initials = profileName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profileName);
  const [editTitle, setEditTitle] = useState(profileTitle);
  const [editPhone, setEditPhone] = useState(profilePhone);
  const [editAvatarPreview, setEditAvatarPreview] = useState<string | null>(null);
  const [editAvatarFile, setEditAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [notifications, setNotifications] = useState({
    updates: true,
    alerts: true,
    documents: false,
  });

  const handleStartEditing = () => {
    setEditName(profileName);
    setEditTitle(profileTitle);
    setEditPhone(profilePhone);
    setEditAvatarPreview(null);
    setEditAvatarFile(null);
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    setEditAvatarPreview(null);
    setEditAvatarFile(null);
    setIsEditing(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast({ title: 'Nome é obrigatório', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      let avatarUrl = profile?.avatar_url || null;

      if (editAvatarFile && user) {
        const ext = editAvatarFile.name.split('.').pop();
        const path = `${user.id}/avatar.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(path, editAvatarFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
        avatarUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from('profiles').update({
        full_name: editName.trim(),
        title: editTitle.trim(),
        phone: editPhone.trim(),
        avatar_url: avatarUrl,
      }).eq('id', user!.id);

      if (error) throw error;

      await refreshProfile();
      setIsEditing(false);
      toast({ title: 'Perfil atualizado com sucesso' });
    } catch (err: any) {
      toast({ title: 'Erro ao salvar perfil', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditAvatarFile(file);
      setEditAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      toast({ title: 'Preencha todos os campos', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: 'A nova senha deve ter pelo menos 6 caracteres', variant: 'destructive' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: 'As senhas não coincidem', variant: 'destructive' });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      toast({ title: 'Erro ao alterar senha', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Senha alterada com sucesso' });
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleLogoutAll = () => {
    toast({ title: 'Todas as sessões foram encerradas' });
  };

  const currentAvatar = isEditing ? (editAvatarPreview ?? profileAvatar) : profileAvatar;

  const linkedProjects = getStoreProjects().map(p => {
    const projectStages = getStoreStages().filter(s => s.projectId === p.id);
    const currentStage = projectStages.find(s => s.id === p.currentStageId);
    const totalProgress = projectStages.length > 0
      ? Math.round(projectStages.reduce((sum, s) => sum + s.progress, 0) / projectStages.length)
      : 0;
    return { ...p, currentStageName: currentStage?.name ?? '-', totalProgress };
  });

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6 md:grid md:grid-cols-[300px_1fr] md:gap-8 md:space-y-0">
      {/* Left column — sticky identity */}
      <div className="md:sticky md:top-6 md:self-start space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8">
            <div className="h-24 w-24 rounded-2xl bg-sidebar flex items-center justify-center shrink-0 overflow-hidden">
              {currentAvatar ? (
                <img src={currentAvatar} alt={profileName} className="h-full w-full object-cover" />
              ) : (
                <span className="font-mono text-2xl font-bold text-sidebar-primary-foreground">
                  {initials}
                </span>
              )}
            </div>
            <div className="text-center">
              <h1 className="text-xl font-semibold text-foreground">{profileName}</h1>
              <p className="text-sm text-muted-foreground mt-1">{profileTitle}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{companyData.name}</p>
            </div>
            {!isEditing && (
              <Button variant="outline" size="sm" className="w-full" onClick={handleStartEditing}>
                <Pencil className="h-4 w-4 mr-1" />
                Editar Perfil
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right column — content cards */}
      <div className="space-y-6">
      {/* Edit Profile Form */}
      {isEditing && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Pencil className="h-4 w-4" />
              Editar Perfil
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="relative h-16 w-16 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0 group border-2 border-dashed border-border hover:border-primary transition-colors"
                >
                  {(editAvatarPreview ?? profileAvatar) ? (
                    <img src={(editAvatarPreview ?? profileAvatar)!} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Camera className="h-5 w-5 text-muted-foreground" />
                  )}
                  <div className="absolute inset-0 bg-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full">
                    <Camera className="h-5 w-5 text-background" />
                  </div>
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                <p className="text-xs text-muted-foreground">Clique para alterar a foto</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-name">Nome</Label>
                <Input id="edit-name" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Seu nome" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-title">Cargo</Label>
                <Input id="edit-title" value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Seu cargo" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">E-mail</Label>
                <Input id="edit-email" type="email" value={profileEmail} disabled className="opacity-60" />
                <p className="text-xs text-muted-foreground">O e-mail não pode ser alterado</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Telefone</Label>
                <Input id="edit-phone" type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+55 11 99999-9999" />
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={handleCancelEditing} disabled={saving}>Cancelar</Button>
                <Button type="submit" className="flex-1" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 2. Company (read-only) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Empresa
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {[
            { label: 'Razão Social', value: companyData.name },
            { label: 'CNPJ', value: companyData.cnpj },
            { label: 'Contato Principal', value: companyData.contact },
          ].map((item, i) => (
            <div key={item.label}>
              {i > 0 && <Separator />}
              <div className="flex items-center gap-4 py-4">
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium text-foreground">{item.value}</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 3. Linked Projects */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Projetos Vinculados
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {linkedProjects.map((p, i) => {
            const status = statusMap[p.status] ?? { label: p.status, variant: 'secondary' as const };
            return (
              <div key={p.id}>
                {i > 0 && <Separator />}
                <div className="py-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Etapa atual: {p.currentStageName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={status.variant}>{status.label}</Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/internal/projects/${p.id}`)}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={p.totalProgress} className="h-2 flex-1" />
                    <span className="text-xs text-muted-foreground w-9 text-right">{p.totalProgress}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* 4. Permissions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Permissões
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Shield className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Administrador</p>
              <p className="text-xs text-muted-foreground">
                Acesso total a todos os projetos, equipes, custos e configurações do sistema.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5. Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notificações
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {[
            { key: 'updates' as const, label: 'Atualizações de projetos', desc: 'Receber notificações sobre novas atualizações e comentários' },
            { key: 'alerts' as const, label: 'Alertas de risco', desc: 'Ser notificado quando um projeto entrar em risco' },
            { key: 'documents' as const, label: 'Novos documentos', desc: 'Receber aviso quando documentos forem enviados' },
          ].map((item, i) => (
            <div key={item.key}>
              {i > 0 && <Separator />}
              <div className="flex items-center justify-between py-4">
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Switch
                  checked={notifications[item.key]}
                  onCheckedChange={(checked) =>
                    setNotifications(prev => ({ ...prev, [item.key]: checked }))
                  }
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 6. Security */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Segurança
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nova senha</Label>
              <Input id="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar nova senha</Label>
              <Input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <Button type="submit" className="w-full">Alterar Senha</Button>
          </form>

          <Separator />

          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground">Sessões ativas</p>
            {sessions.map((s) => (
              <div key={s.id} className="flex items-center gap-4 py-2">
                <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <s.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {s.device}
                    {s.current && <Badge variant="outline" className="ml-2 text-xs">Atual</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">{s.location} · {s.lastActive}</p>
                </div>
              </div>
            ))}
            <Button variant="destructive" size="sm" className="w-full" onClick={handleLogoutAll}>
              <LogOut className="h-4 w-4 mr-1" />
              Encerrar todas as sessões
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 7. Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Atividade Recente
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {activityLog.map((a, i) => (
            <div key={a.id}>
              {i > 0 && <Separator />}
              <div className="flex items-center gap-4 py-4">
                <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <a.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{a.action}</p>
                  <p className="text-xs text-muted-foreground">{a.project} · {a.time}</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
