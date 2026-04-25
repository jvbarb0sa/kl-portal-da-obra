import { useState, useRef, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import ProfileEditDrawer from '@/components/profile/ProfileEditDrawer';
import { Activity, Bell, Camera, Clock, Mail, Settings, Globe, Lock, Monitor, Moon, Pencil, Plug, Shield, LogOut, Smartphone, Loader2, Sun, Trash2, Upload, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import AuditTab from '@/components/compliance/AuditTab';
import IntegrationsTab from '@/components/settings/IntegrationsTab';
import { PageHero } from '@/components/PageHero';

/* ── Static data ──────────────────────────────────────── */

const companyData = {
  name: 'KL Engenharia Elétrica LTDA',
  cnpj: '56.104.172/0001-60',
  contact: 'contato@klengenharia.com.br',
};

const sessions = [
  { id: 's1', browser: 'Chrome', device: 'Desktop', lastActive: 'Agora', icon: Monitor, current: true },
  { id: 's2', browser: 'Safari', device: 'iPhone 15', lastActive: 'Há 2 horas', icon: Smartphone, current: false },
];

/* ── Component ────────────────────────────────────────── */

export default function InternalProfile() {
  const { toast } = useToast();
  const { user, profile } = useAuth();
  const { theme, setTheme } = useTheme();
  const logoFileRef = useRef<HTMLInputElement>(null);

  const profileName = profile?.full_name || user?.user_metadata?.full_name || '';
  const profileTitle = profile?.title || user?.user_metadata?.title || '';
  const profileAvatar = profile?.avatar_url || null;
  const profileEmail = user?.email || '';
  const profilePhone = profile?.phone || '';
  const initials = profileName.split(' ').filter(Boolean).map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  const [activeTab, setActiveTab] = useState<'account' | 'preferences' | 'security' | 'compliance' | 'integrations'>('account');
  const [editOpen, setEditOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [language, setLanguage] = useState('pt-BR');
  const [timezone, setTimezone] = useState('america-sao-paulo');
  const [dailySummary, setDailySummary] = useState(true);
  const [notifications, setNotifications] = useState({ push: true, sms: false, email: true });

  // Company logo
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const { data } = supabase.storage.from('company-assets').getPublicUrl('logo');
    fetch(data.publicUrl, { method: 'HEAD' }).then(res => {
      if (res.ok) setLogoUrl(data.publicUrl + '?t=' + Date.now());
    }).catch(() => {});
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { error } = await supabase.storage.from('company-assets').upload('logo', file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('company-assets').getPublicUrl('logo');
      setLogoUrl(data.publicUrl + '?t=' + Date.now());
      toast({ title: 'Logo atualizado' });
    } catch (err: any) {
      toast({ title: 'Erro ao enviar logo', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      if (logoFileRef.current) logoFileRef.current.value = '';
    }
  };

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
    setPasswordDialogOpen(false);
  };

  const tabs = [
    { key: 'account' as const, label: 'Minha conta', icon: User },
    { key: 'preferences' as const, label: 'Preferências', icon: Settings },
    { key: 'security' as const, label: 'Segurança', icon: Shield },
    { key: 'compliance' as const, label: 'Compliance & Auditoria', icon: Activity, badge: 'Admin' },
    { key: 'integrations' as const, label: 'Integrações', icon: Plug },
  ];

  return (
    <>
      <div className="min-h-full bg-background">
        <div className="px-4 py-6 md:px-9 md:py-8">
          {/* Title */}
          <div className="mb-6">
            <PageHero title="Minha conta" subtitle="Perfil, preferências, segurança e integrações" icon={<User />} />
          </div>

          {/* Tabs */}
          <div className="border-b border-border" style={{ marginBottom: 28 }}>
           <div className="flex gap-1">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2.5 px-5 py-3 text-sm -mb-px border-b-[2.5px]
                    transition-all duration-200 cursor-pointer active:scale-[0.985] ${
                    activeTab === tab.key
                      ? 'font-semibold text-primary border-b-primary'
                      : 'font-medium text-muted-foreground border-b-transparent hover:text-foreground'
                  }`}
                >
                  <tab.icon className={`h-4 w-4 transition-colors ${activeTab === tab.key ? 'text-primary' : 'text-muted-foreground'}`} />
                  {tab.label}
                  {'badge' in tab && tab.badge && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-medium">{tab.badge}</Badge>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* ═══ TAB: MINHA CONTA ═══ */}
          {activeTab === 'account' && (
            <div className="space-y-6">
              {/* Foto de perfil */}
              <SectionCard>
                <SectionRow
                  left={
                    <div>
                      <SectionTitle>Foto de perfil</SectionTitle>
                      <p className="text-muted-foreground text-[13px] mt-1">Envie a foto do seu perfil.</p>
                      <p className="text-muted-foreground/70 text-xs mt-0.5">JPG ou PNG. Máx. 1MB. Ideal: 250×250px.</p>
                    </div>
                  }
                  right={
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setEditOpen(true)}
                        className="relative shrink-0 group cursor-pointer"
                        style={{ width: 72, height: 72 }}
                      >
                        <div className="w-full h-full overflow-hidden flex items-center justify-center rounded-[6px] border-2 border-border">
                          {profileAvatar ? (
                            <img src={profileAvatar} alt={profileName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-navy">
                              <span className="font-mono text-base font-semibold text-white">{initials}</span>
                            </div>
                          )}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 rounded-[6px] bg-foreground/30">
                          <Camera className="h-5 w-5 text-white" />
                        </div>
                      </button>
                      <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                        <Camera className="h-3.5 w-3.5 mr-1.5" />Alterar foto
                      </Button>
                    </div>
                  }
                />
              </SectionCard>

              {/* Informações pessoais */}
              <SectionCard>
                <div className="flex items-center justify-between mb-5">
                  <SectionTitle>Informações pessoais</SectionTitle>
                  <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                    <Pencil className="h-3.5 w-3.5 mr-1.5" />Editar informações
                  </Button>
                </div>
                <div className="space-y-0">
                  <InfoRow label="Nome completo" value={profileName} />
                  <InfoRow label="Telefone" value={profilePhone || '-'} />
                  <InfoRow label="E-mail" value={profileEmail} />
                  <InfoRow label="Cargo" value={profileTitle || '-'} last />
                </div>
              </SectionCard>

              {/* Informações da empresa */}
              <SectionCard>
                <div className="flex items-center justify-between mb-5">
                  <SectionTitle>Informações da empresa</SectionTitle>
                </div>
                <div className="space-y-0">
                  <InfoRow label="Empresa" value={companyData.name} />
                  <InfoRow label="CNPJ" value={companyData.cnpj} />
                  <InfoRow label="Contato" value={companyData.contact} />
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[13px] font-medium text-muted-foreground">Logo</span>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-[6px] bg-muted flex items-center justify-center border border-border overflow-hidden">
                        {logoUrl ? (
                          <img src={logoUrl} alt="Logo" className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-[11px] font-semibold text-muted-foreground">KL</span>
                        )}
                      </div>
                      <input ref={logoFileRef} type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                      <Button variant="outline" size="sm" onClick={() => logoFileRef.current?.click()} disabled={uploading}>
                        {uploading ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Upload className="h-3.5 w-3.5 mr-1.5" />}
                        {uploading ? 'Enviando...' : 'Alterar logo'}
                      </Button>
                    </div>
                  </div>
                </div>
              </SectionCard>
            </div>
          )}

          {/* ═══ TAB: PREFERÊNCIAS ═══ */}
          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <SectionCard>
                <SectionTitle>Geral</SectionTitle>
                <p className="text-muted-foreground text-[13px] mt-1 mb-5">Configurações gerais da sua conta.</p>

                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">Resumo diário</p>
                      <p className="text-xs text-muted-foreground/70">Receba um resumo diário por email.</p>
                    </div>
                    <Switch checked={dailySummary} onCheckedChange={setDailySummary} />
                  </div>
                  <div className="h-px bg-border/50" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Globe className="h-3.5 w-3.5" />Idioma</Label>
                      <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pt-BR">Português (BR)</SelectItem>
                          <SelectItem value="en-US" disabled>English (US)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Clock className="h-3.5 w-3.5" />Fuso horário</Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="america-sao-paulo">América/São Paulo (GMT-3)</SelectItem>
                          <SelectItem value="america-manaus">América/Manaus (GMT-4)</SelectItem>
                          <SelectItem value="america-fortaleza">América/Fortaleza (GMT-3)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionTitle>Notificações</SectionTitle>
                <p className="text-muted-foreground text-[13px] mt-1 mb-5">Escolha como deseja ser notificado sobre atualizações, documentos e aprovações.</p>

                {([
                  { key: 'push' as const, label: 'Notificações Push', desc: 'Receba alertas em tempo real no navegador e dispositivo.', icon: Bell, disabled: false, comingSoon: false },
                  { key: 'sms' as const, label: 'SMS', desc: 'Alertas por mensagem de texto para eventos críticos.', icon: Smartphone, disabled: true, comingSoon: true },
                  { key: 'email' as const, label: 'E-mail', desc: 'Resumos e notificações importantes por email.', icon: Mail, disabled: false, comingSoon: false },
                ]).map((item, i, arr) => (
                  <div key={item.key}>
                    <div className="flex items-center justify-between py-3.5">
                      <div className="flex items-center gap-3">
                        <item.icon className={`h-4 w-4 ${item.disabled ? 'text-muted-foreground/40' : 'text-muted-foreground'}`} />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-medium ${item.disabled ? 'text-muted-foreground/60' : 'text-foreground'}`}>{item.label}</p>
                            {item.comingSoon && <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-medium">Em breve</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground/70">{item.desc}</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications[item.key]}
                        onCheckedChange={checked => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                        disabled={item.disabled}
                      />
                    </div>
                    {i < arr.length - 1 && <div className="h-px bg-border/50" />}
                  </div>
                ))}
              </SectionCard>

              <SectionCard>
                <SectionTitle>Aparência</SectionTitle>
                <p className="text-muted-foreground text-[13px] mt-1 mb-5">Personalize o tema do sistema.</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'light', label: 'Claro', icon: Sun },
                    { value: 'dark', label: 'Escuro', icon: Moon },
                    { value: 'system', label: 'Sistema', icon: Monitor },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setTheme(opt.value)}
                      className={`flex flex-col items-center gap-2 p-4 rounded-[6px] transition-colors cursor-pointer border-2 ${
                        theme === opt.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border bg-card'
                      }`}
                    >
                      <opt.icon className={`h-5 w-5 ${theme === opt.value ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className={`text-[13px] font-medium ${theme === opt.value ? 'text-primary' : 'text-foreground'}`}>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </SectionCard>

              <div className="flex justify-end">
                <Button onClick={() => toast({ title: 'Preferências salvas' })}>Salvar preferências</Button>
              </div>
            </div>
          )}

          {/* ═══ TAB: SEGURANÇA ═══ */}
          {activeTab === 'security' && (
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
          )}

          {/* ═══ TAB: COMPLIANCE ═══ */}
          {activeTab === 'compliance' && <AuditTab />}

          {/* ═══ TAB: INTEGRAÇÕES ═══ */}
          {activeTab === 'integrations' && <IntegrationsTab />}
        </div>
      </div>

      {/* Password Dialog */}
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

      <ProfileEditDrawer open={editOpen} onOpenChange={setEditOpen} storageBucket="avatars" />
    </>
  );
}

/* ── Sub-components ───────────────────────────────────── */

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-[6px] p-6">
      {children}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <p className="text-base font-semibold text-foreground">{children}</p>;
}

function SectionRow({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex-1">{left}</div>
      <div className="shrink-0">{right}</div>
    </div>
  );
}

function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-3 ${last ? '' : 'border-b border-border/50'}`}>
      <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}
