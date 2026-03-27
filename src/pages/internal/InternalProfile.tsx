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
import { Camera, Clock, Envelope, Gear, Globe, Lock, Monitor, Moon, PencilSimple, Shield, SignOut, DeviceMobile, SpinnerGap, Sun, Trash, UploadSimple, User } from '@phosphor-icons/react';

/* ── Static data ──────────────────────────────────────── */

const companyData = {
  name: 'KL Engenharia Elétrica LTDA',
  cnpj: '56.104.172/0001-60',
  contact: 'contato@klengenharia.com.br',
};

const sessions = [
  { id: 's1', browser: 'Chrome', device: 'Desktop', lastActive: 'Agora', icon: Monitor, current: true },
  { id: 's2', browser: 'Safari', device: 'iPhone 15', lastActive: 'Há 2 horas', icon: DeviceMobile, current: false },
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

  const [activeTab, setActiveTab] = useState<'account' | 'preferences' | 'security'>('account');
  const [editOpen, setEditOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [language, setLanguage] = useState('pt-BR');
  const [timezone, setTimezone] = useState('america-sao-paulo');
  const [dailySummary, setDailySummary] = useState(true);
  const [notifications, setNotifications] = useState({ push: true, sms: false, whatsapp: true, email: true });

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
    { key: 'preferences' as const, label: 'Preferências', icon: Gear },
    { key: 'security' as const, label: 'Segurança', icon: Shield },
  ];

  return (
    <>
      <div className="min-h-full" style={{ background: '#f4f6f9' }}>
        <div className="px-4 py-6 md:px-9 md:py-8 max-w-4xl mx-auto">
          {/* Title */}
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0d1829', marginBottom: 24 }}>Minha conta</h1>

          {/* Tabs */}
          <div style={{ borderBottom: '1px solid #e2e8f0', marginBottom: 28 }}>
            <div className="flex gap-0">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="flex items-center gap-2 transition-colors duration-150"
                  style={{
                    padding: '10px 20px',
                    fontSize: 14,
                    fontWeight: activeTab === tab.key ? 600 : 500,
                    color: activeTab === tab.key ? '#3b82f6' : '#718096',
                    background: 'none',
                    border: 'none',
                    borderBottomWidth: 2,
                    borderBottomStyle: 'solid',
                    borderBottomColor: activeTab === tab.key ? '#3b82f6' : 'transparent',
                    cursor: 'pointer',
                    marginBottom: -1,
                  }}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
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
                      <p style={{ fontSize: 13, color: '#718096', marginTop: 4 }}>Envie a foto do seu perfil.</p>
                      <p style={{ fontSize: 12, color: '#a0aec0', marginTop: 2 }}>JPG ou PNG. Máx. 1MB. Ideal: 250×250px.</p>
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
                        <div
                          className="w-full h-full overflow-hidden flex items-center justify-center"
                          style={{ borderRadius: 16, border: '2px solid #e2e8f0' }}
                        >
                          {profileAvatar ? (
                            <img src={profileAvatar} alt={profileName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center" style={{ background: '#0f1f3d' }}>
                              <span className="font-mono text-base font-bold text-white">{initials}</span>
                            </div>
                          )}
                        </div>
                        <div
                          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                          style={{ borderRadius: 16, background: 'rgba(0,0,0,0.3)' }}
                        >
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
                <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
                  <SectionTitle>Informações pessoais</SectionTitle>
                  <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                    <PencilSimple className="h-3.5 w-3.5 mr-1.5" />Editar informações
                  </Button>
                </div>
                <div className="space-y-0">
                  <InfoRow label="Nome completo" value={profileName} />
                  <InfoRow label="Telefone" value={profilePhone || '—'} />
                  <InfoRow label="E-mail" value={profileEmail} />
                  <InfoRow label="Cargo" value={profileTitle || '—'} last />
                </div>
              </SectionCard>

              {/* Informações da empresa */}
              <SectionCard>
                <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
                  <SectionTitle>Informações da empresa</SectionTitle>
                </div>
                <div className="space-y-0">
                  <InfoRow label="Empresa" value={companyData.name} />
                  <InfoRow label="CNPJ" value={companyData.cnpj} />
                  <InfoRow label="Contato" value={companyData.contact} />
                  <div className="flex items-center justify-between py-3">
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#718096' }}>Logo</span>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center border border-border overflow-hidden">
                        {logoUrl ? (
                          <img src={logoUrl} alt="Logo" className="h-full w-full object-cover" />
                        ) : (
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#718096' }}>KL</span>
                        )}
                      </div>
                      <input ref={logoFileRef} type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                      <Button variant="outline" size="sm" onClick={() => logoFileRef.current?.click()} disabled={uploading}>
                        {uploading ? <SpinnerGap className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <UploadSimple className="h-3.5 w-3.5 mr-1.5" />}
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
                <p style={{ fontSize: 13, color: '#718096', marginTop: 4, marginBottom: 20 }}>Configurações gerais da sua conta.</p>

                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 500, color: '#0d1829' }}>Resumo diário</p>
                      <p style={{ fontSize: 12, color: '#a0aec0' }}>Receba um resumo diário por email.</p>
                    </div>
                    <Switch checked={dailySummary} onCheckedChange={setDailySummary} />
                  </div>
                  <div style={{ height: 1, background: '#f1f5f9' }} />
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
                <p style={{ fontSize: 13, color: '#718096', marginTop: 4, marginBottom: 20 }}>Escolha como deseja ser notificado.</p>

                {([
                  { key: 'push' as const, label: 'Notificações Push', desc: 'Notificações no navegador e dispositivo.' },
                  { key: 'sms' as const, label: 'SMS', desc: 'Receba alertas por mensagem de texto.' },
                  { key: 'whatsapp' as const, label: 'WhatsApp', desc: 'Atualizações pelo WhatsApp.' },
                  { key: 'email' as const, label: 'E-mail', desc: 'Notificações por email.' },
                ]).map((item, i, arr) => (
                  <div key={item.key}>
                    <div className="flex items-center justify-between py-3">
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 500, color: '#0d1829' }}>{item.label}</p>
                        <p style={{ fontSize: 12, color: '#a0aec0' }}>{item.desc}</p>
                      </div>
                      <Switch
                        checked={notifications[item.key]}
                        onCheckedChange={checked => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                      />
                    </div>
                    {i < arr.length - 1 && <div style={{ height: 1, background: '#f1f5f9' }} />}
                  </div>
                ))}
              </SectionCard>

              <SectionCard>
                <SectionTitle>Aparência</SectionTitle>
                <p style={{ fontSize: 13, color: '#718096', marginTop: 4, marginBottom: 20 }}>Personalize o tema do sistema.</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'light', label: 'Claro', icon: Sun },
                    { value: 'dark', label: 'Escuro', icon: Moon },
                    { value: 'system', label: 'Sistema', icon: Monitor },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setTheme(opt.value)}
                      className="flex flex-col items-center gap-2 p-4 rounded-xl transition-colors"
                      style={{
                        border: theme === opt.value ? '2px solid #3b82f6' : '2px solid #e2e8f0',
                        background: theme === opt.value ? 'rgba(59,130,246,0.04)' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <opt.icon className="h-5 w-5" style={{ color: theme === opt.value ? '#3b82f6' : '#718096' }} />
                      <span style={{ fontSize: 13, fontWeight: 500, color: theme === opt.value ? '#3b82f6' : '#0d1829' }}>{opt.label}</span>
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
                <p style={{ fontSize: 13, color: '#718096', marginTop: 4, marginBottom: 20 }}>Gerencie suas credenciais de acesso.</p>

                <div className="space-y-0">
                  <div className="flex items-center justify-between py-3.5" style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <div className="flex items-center gap-3">
                      <Lock className="h-4 w-4" style={{ color: '#718096' }} />
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 500, color: '#0d1829' }}>Senha</p>
                        <p style={{ fontSize: 12, color: '#a0aec0' }}>Última alteração: nunca</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setPasswordDialogOpen(true)}>Alterar senha</Button>
                  </div>
                  <div className="flex items-center justify-between py-3.5" style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <div className="flex items-center gap-3">
                      <Envelope className="h-4 w-4" style={{ color: '#718096' }} />
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 500, color: '#0d1829' }}>E-mail de acesso</p>
                        <p style={{ fontSize: 12, color: '#a0aec0' }}>{profileEmail}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" disabled>Alterar E-mail</Button>
                  </div>
                  <div className="flex items-center justify-between py-3.5">
                    <div className="flex items-center gap-3">
                      <Shield className="h-4 w-4" style={{ color: '#718096' }} />
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 500, color: '#0d1829' }}>Autenticação 2FA</p>
                        <p style={{ fontSize: 12, color: '#a0aec0' }}>Não habilitado</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" disabled>Habilitar</Button>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionTitle>Dispositivos conectados</SectionTitle>
                <p style={{ fontSize: 13, color: '#718096', marginTop: 4, marginBottom: 20 }}>Sessões ativas na sua conta.</p>

                <div className="overflow-x-auto">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <th style={{ textAlign: 'left', padding: '8px 0', fontSize: 12, fontWeight: 600, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Navegador</th>
                        <th style={{ textAlign: 'left', padding: '8px 0', fontSize: 12, fontWeight: 600, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Dispositivo</th>
                        <th style={{ textAlign: 'left', padding: '8px 0', fontSize: 12, fontWeight: 600, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                        <th style={{ textAlign: 'right', padding: '8px 0', fontSize: 12, fontWeight: 600, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map(s => (
                        <tr key={s.id} style={{ borderBottom: '1px solid #f9fafb' }}>
                          <td style={{ padding: '12px 0', fontSize: 13, fontWeight: 500, color: '#0d1829' }}>
                            <div className="flex items-center gap-2">
                              <s.icon className="h-4 w-4" style={{ color: '#718096' }} />
                              {s.browser}
                            </div>
                          </td>
                          <td style={{ padding: '12px 0', fontSize: 13, color: '#718096' }}>{s.device}</td>
                          <td style={{ padding: '12px 0' }}>
                            {s.current ? (
                              <span style={{ background: '#f0fdf4', color: '#10b981', borderRadius: 6, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>Dispositivo atual</span>
                            ) : (
                              <span style={{ fontSize: 12, color: '#a0aec0' }}>{s.lastActive}</span>
                            )}
                          </td>
                          <td style={{ padding: '12px 0', textAlign: 'right' }}>
                            {!s.current && (
                              <button
                                onClick={() => toast({ title: 'Sessão encerrada' })}
                                className="transition-colors"
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 13, fontWeight: 500 }}
                              >
                                <Trash className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {sessions.filter(s => !s.current).length > 0 && (
                  <div style={{ paddingTop: 16 }}>
                    <button
                      className="flex items-center gap-1.5 transition-colors"
                      style={{ background: 'none', border: 'none', fontSize: 13, fontWeight: 600, color: '#ef4444', cursor: 'pointer' }}
                      onClick={() => toast({ title: 'Todas as sessões foram encerradas' })}
                    >
                      <SignOut className="h-3.5 w-3.5" />Encerrar outras sessões
                    </button>
                  </div>
                )}
              </SectionCard>
            </div>
          )}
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
    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 24 }}>
      {children}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 16, fontWeight: 700, color: '#0d1829' }}>{children}</p>;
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
    <div
      className="flex items-center justify-between py-3"
      style={{ borderBottom: last ? 'none' : '1px solid #f1f5f9' }}
    >
      <span style={{ fontSize: 13, fontWeight: 500, color: '#718096' }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 500, color: '#0d1829' }}>{value}</span>
    </div>
  );
}
