import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Lock, Pencil, Mail, Bell, Monitor, Smartphone, LogOut,
  FileText, FolderOpen, Clock, ChevronRight, Calendar,
  History, Activity, Zap, Camera, Briefcase, Shield,
  Eye, AlertTriangle, MessageSquare,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import ProfileEditDrawer from '@/components/profile/ProfileEditDrawer';
import { ActivityHistoryDialog } from '@/components/profile/ActivityHistoryDialog';

/* ── Static data ──────────────────────────────────────── */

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
  { id: 'a1', action: 'Visualizou atualização da Alvenaria', project: 'Ed. Aurora Tower', time: 'Hoje, 10:15', icon: Eye, iconBg: '#eff6ff', iconColor: '#3b82f6' },
  { id: 'a2', action: 'Comentou na atualização #1', project: 'Ed. Aurora Tower', time: 'Hoje, 10:20', icon: MessageSquare, iconBg: '#f0fdf4', iconColor: '#10b981' },
  { id: 'a3', action: 'Baixou documento Contrato Aurora Tower', project: 'Ed. Aurora Tower', time: 'Ontem, 16:30', icon: FileText, iconBg: '#f5f3ff', iconColor: '#8b5cf6' },
  { id: 'a4', action: 'Acessou documentos do projeto', project: 'Retrofit Cj. Comercial', time: 'Ontem, 09:00', icon: FolderOpen, iconBg: '#fffbeb', iconColor: '#f59e0b' },
  { id: 'a5', action: 'Visualizou cronograma geral', project: 'Ed. Aurora Tower', time: '15/03/2026, 14:45', icon: Clock, iconBg: '#f0f9ff', iconColor: '#0ea5e9' },
  { id: 'a6', action: 'Aprovou orçamento de Alvenaria', project: 'Ed. Aurora Tower', time: '14/03/2026, 11:30', icon: FileText, iconBg: '#f0fdf4', iconColor: '#10b981' },
  { id: 'a7', action: 'Visualizou fotos da obra', project: 'Retrofit Cj. Comercial', time: '14/03/2026, 09:15', icon: Eye, iconBg: '#eff6ff', iconColor: '#3b82f6' },
  { id: 'a8', action: 'Baixou relatório mensal', project: 'Ed. Aurora Tower', time: '13/03/2026, 17:00', icon: FileText, iconBg: '#f5f3ff', iconColor: '#8b5cf6' },
  { id: 'a9', action: 'Comentou na atualização #4', project: 'Retrofit Cj. Comercial', time: '13/03/2026, 10:20', icon: MessageSquare, iconBg: '#f0fdf4', iconColor: '#10b981' },
  { id: 'a10', action: 'Visualizou etapa Estrutura', project: 'Ed. Aurora Tower', time: '12/03/2026, 15:45', icon: Eye, iconBg: '#eff6ff', iconColor: '#3b82f6' },
];

const statusStyles: Record<string, { label: string; bg: string; color: string }> = {
  active: { label: 'Ativo', bg: '#f0fdf4', color: '#10b981' },
  cooling: { label: 'Esfriando', bg: '#fffbeb', color: '#f59e0b' },
  risk: { label: 'Em risco', bg: '#fef2f2', color: '#ef4444' },
  completed: { label: 'Concluído', bg: '#f4f6f9', color: '#718096' },
};

/* ── Component ────────────────────────────────────────── */

export default function ClientProfile() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const profileName = profile?.full_name || user?.user_metadata?.full_name || '';
  const profileTitle = profile?.title || user?.user_metadata?.title || '';
  const profileAvatar = profile?.avatar_url || null;
  const profileEmail = user?.email || '';
  const initials = profileName.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  const [editOpen, setEditOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notifications, setNotifications] = useState({ updates: true, alerts: true, documents: false });
  const [historyOpen, setHistoryOpen] = useState(false);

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

  const linkedProjects = getStoreProjects().filter(p => p.clientId === 'c1').map(p => {
    const projectStages = getStoreStages().filter(s => s.projectId === p.id);
    const currentStage = projectStages.find(s => s.id === p.currentStageId);
    const totalProgress = projectStages.length > 0
      ? Math.round(projectStages.reduce((sum, s) => sum + s.progress, 0) / projectStages.length)
      : 0;
    return { ...p, currentStageName: currentStage?.name ?? '-', totalProgress, deadline: p.deadline };
  });

  const activeNotifications = Object.values(notifications).filter(Boolean).length;

  const notifItems = [
    { key: 'updates' as const, label: 'Atualizações de projetos', icon: Activity },
    { key: 'alerts' as const, label: 'Alertas de risco', icon: AlertTriangle },
    { key: 'documents' as const, label: 'Novos documentos', icon: FolderOpen },
  ];

  return (
    <>
      <div style={{ background: '#f4f6f9', minHeight: '100%' }}>
        <div className="px-4 py-6 md:px-9 md:py-8 max-w-[1100px] mx-auto">

          {/* ════════════ HERO CARD ════════════ */}
          <div
            className="relative overflow-hidden mb-5"
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 16,
            }}
          >
            {/* Gradient stripe */}
            <div
              className="absolute top-0 left-0 right-0"
              style={{
                height: 4,
                background: 'linear-gradient(90deg, #0f1f3d, #e8472a)',
                borderRadius: '16px 16px 0 0',
              }}
            />

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-5 sm:p-7 pt-7 sm:pt-8">
              {/* Avatar */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setEditOpen(true)}
                      className="relative shrink-0 group cursor-pointer"
                      style={{ width: 80, height: 80 }}
                    >
                      <div
                        className="w-full h-full overflow-hidden flex items-center justify-center"
                        style={{
                          borderRadius: 20,
                          border: '3px solid #e2e8f0',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
                        }}
                      >
                        {profileAvatar ? (
                          <img src={profileAvatar} alt={profileName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center" style={{ background: '#0f1f3d' }}>
                            <span className="font-mono text-lg font-bold text-white">{initials}</span>
                          </div>
                        )}
                      </div>
                      <div
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                        style={{ borderRadius: 20, background: 'rgba(0,0,0,0.3)' }}
                      >
                        <Camera className="h-5 w-5 text-white" />
                      </div>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Alterar foto</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Info */}
              <div className="flex-1 min-w-0">
                {/* Line 1 — Name + badge */}
                <div className="flex items-center gap-2.5">
                  <h1
                    className="truncate"
                    style={{ fontSize: 22, fontWeight: 700, color: '#0d1829', letterSpacing: '-0.3px', lineHeight: 1.2 }}
                  >
                    {profileName}
                  </h1>
                  <span
                    className="inline-flex items-center shrink-0"
                    style={{
                      background: '#eff6ff',
                      color: '#3b82f6',
                      borderRadius: 20,
                      padding: '3px 10px',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6', marginRight: 5, display: 'inline-block' }} />
                    Cliente
                  </span>
                </div>

                {/* Line 2 — Title + Company */}
                <p style={{ fontSize: 14, fontWeight: 500, color: '#4a5568', marginTop: 4 }}>
                  {profileTitle}{profileTitle && ' · '}{companyData.name}
                </p>

                {/* Line 3 — Email */}
                {profileEmail && (
                  <p className="flex items-center gap-1.5" style={{ fontSize: 13, color: '#718096', marginTop: 3 }}>
                    <Mail className="h-3.5 w-3.5" style={{ color: '#a0aec0' }} />
                    {profileEmail}
                  </p>
                )}

                {/* Line 4 — Stats */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-5" style={{ marginTop: 14 }}>
                  <StatPill icon={Briefcase} value={linkedProjects.length} label={linkedProjects.length === 1 ? 'obra' : 'obras'} />
                  <div className="hidden sm:block" style={{ width: 1, height: 14, background: '#e2e8f0' }} />
                  <StatPill icon={Bell} value={activeNotifications} label="notificações" />
                  <div className="hidden sm:block" style={{ width: 1, height: 14, background: '#e2e8f0' }} />
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" style={{ color: '#a0aec0' }} />
                    <span style={{ fontSize: 13, color: '#718096' }}>Último acesso: </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#0d1829' }}>Agora</span>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
                <button
                  onClick={() => {
                    const el = document.getElementById('security-card');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 transition-all duration-150"
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    padding: '9px 16px',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#4a5568',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#0d1829'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#4a5568'; }}
                >
                  <Lock className="h-3.5 w-3.5" />Segurança
                </button>
                <button
                  onClick={() => setEditOpen(true)}
                  className="inline-flex items-center gap-1.5 text-white transition-all duration-150"
                  style={{
                    background: '#e8472a',
                    border: 'none',
                    borderRadius: 8,
                    padding: '9px 16px',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(232,71,42,0.25)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#d03d22'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(232,71,42,0.30)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#e8472a'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(232,71,42,0.25)'; }}
                >
                  <Pencil className="h-3.5 w-3.5" />Editar perfil
                </button>
              </div>
            </div>
          </div>

          {/* ════════════ 2-COL GRID ════════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-[62%_1fr] gap-5">

            {/* ── LEFT COLUMN ────────────────────── */}
            <div className="space-y-4">

              {/* PROJETOS VINCULADOS */}
              <ProfileCard>
                <CardHeader title="Projetos vinculados" badge={String(linkedProjects.length)} />
                {linkedProjects.length === 0 ? (
                  <div style={{ padding: '48px 20px', textAlign: 'center' }}>
                    <Briefcase className="h-8 w-8 mx-auto mb-3" style={{ color: '#e2e8f0' }} />
                    <p style={{ fontSize: 13, color: '#a0aec0' }}>Nenhuma obra vinculada à sua conta.</p>
                  </div>
                ) : (
                  <div>
                    {linkedProjects.map((p, i) => {
                      const st = statusStyles[p.status] ?? statusStyles.completed;
                      return (
                        <div
                          key={p.id}
                          className="flex items-center gap-3.5 cursor-pointer transition-colors duration-100"
                          style={{
                            padding: '14px 20px',
                            borderBottom: i < linkedProjects.length - 1 ? '1px solid #f9fafb' : 'none',
                          }}
                          onClick={() => navigate(`/client/projects/${p.id}`)}
                          onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                          <div
                            className="shrink-0 flex items-center justify-center"
                            style={{ width: 36, height: 36, borderRadius: 8, background: '#eff6ff' }}
                          >
                            <Zap className="h-4 w-4" style={{ color: '#0f1f3d' }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate" style={{ fontSize: 14, fontWeight: 600, color: '#0d1829' }}>{p.name}</span>
                              <span
                                className="shrink-0"
                                style={{
                                  background: st.bg,
                                  color: st.color,
                                  borderRadius: 6,
                                  padding: '2px 8px',
                                  fontSize: 11,
                                  fontWeight: 600,
                                }}
                              >
                                {st.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-2" style={{ marginTop: 7 }}>
                              <div className="flex-1 max-w-[200px]" style={{ height: 4, background: '#f1f5f9', borderRadius: 2, overflow: 'hidden' }}>
                                <div style={{ width: `${p.totalProgress}%`, height: '100%', background: '#0f1f3d', borderRadius: 2 }} />
                              </div>
                              <span style={{ fontSize: 11, color: '#a0aec0' }}>
                                {p.totalProgress}% · {p.deadline}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0" style={{ color: '#cbd5e1' }} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </ProfileCard>

              {/* ATIVIDADE RECENTE */}
              <ProfileCard>
                <CardHeader title="Atividade recente" />
                <div style={{ padding: '4px 0' }}>
                  {activityLog.slice(0, 5).map((a, i) => (
                    <div
                      key={a.id}
                      className="relative flex items-start gap-3"
                      style={{ padding: '12px 20px' }}
                    >
                      {i < 4 && (
                        <div
                          className="absolute"
                          style={{ left: 32, top: 36, bottom: -6, width: 1, background: '#f1f5f9' }}
                        />
                      )}
                      <div
                        className="shrink-0 flex items-center justify-center"
                        style={{ width: 32, height: 32, borderRadius: 8, background: a.iconBg }}
                      >
                        <a.icon className="h-4 w-4" style={{ color: a.iconColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p style={{ fontSize: 13, fontWeight: 600, color: '#0d1829' }}>{a.action}</p>
                        <p style={{ fontSize: 12, color: '#a0aec0', marginTop: 2 }}>{a.project} · {a.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: '12px 20px', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    className="inline-flex items-center gap-1 transition-all duration-150 group"
                    style={{ fontSize: 13, fontWeight: 600, color: '#e8472a', cursor: 'pointer', background: 'none', border: 'none' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#d03d22')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#e8472a')}
                    onClick={() => setHistoryOpen(true)}
                  >
                    <History className="h-3.5 w-3.5" />
                    <span>Ver histórico completo</span>
                    <ChevronRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </ProfileCard>
            </div>

            {/* ── RIGHT COLUMN ───────────────────── */}
            <div className="space-y-4">

              {/* EMPRESA */}
              <ProfileCard padding>
                <SectionHeader>Empresa</SectionHeader>
                <div className="flex items-center gap-3" style={{ marginBottom: 16 }}>
                  <div
                    className="shrink-0 flex items-center justify-center"
                    style={{ width: 40, height: 40, borderRadius: 10, background: '#0f1f3d', border: '1px solid #e2e8f0' }}
                  >
                    <span style={{ fontSize: 15, fontWeight: 700, color: '#ffffff' }}>AI</span>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0d1829' }}>{companyData.name}</span>
                </div>
                <div style={{ height: 1, background: '#f1f5f9', marginBottom: 14 }} />
                <InfoField label="CNPJ" value={companyData.cnpj} />
                <InfoField label="Contato" value={companyData.contact} isLink />
              </ProfileCard>

              {/* NOTIFICAÇÕES */}
              <ProfileCard padding>
                <SectionHeader>Notificações</SectionHeader>
                {notifItems.map((item, i) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between"
                    style={{
                      padding: '10px 0',
                      borderBottom: i < notifItems.length - 1 ? '1px solid #f9fafb' : 'none',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <item.icon className="h-4 w-4" style={{ color: '#718096' }} />
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#0d1829' }}>{item.label}</span>
                    </div>
                    <Switch
                      checked={notifications[item.key]}
                      onCheckedChange={checked => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                      className="data-[state=checked]:bg-emerald-500"
                    />
                  </div>
                ))}
              </ProfileCard>

              {/* SEGURANÇA */}
              <ProfileCard padding id="security-card">
                <SectionHeader>Segurança</SectionHeader>
                <div
                  className="flex items-center justify-between"
                  style={{ padding: '12px 0', borderBottom: '1px solid #f9fafb' }}
                >
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4" style={{ color: '#718096' }} />
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 500, color: '#0d1829' }}>Senha</p>
                      <p style={{ fontSize: 11, color: '#a0aec0' }}>Última alteração: nunca</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPasswordDialogOpen(true)}
                    className="transition-all duration-150"
                    style={{
                      background: '#f4f6f9',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      padding: '6px 14px',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#4a5568',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.background = '#ffffff'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f4f6f9'; }}
                  >
                    Alterar
                  </button>
                </div>
              </ProfileCard>

              {/* SESSÕES ATIVAS */}
              <ProfileCard padding>
                <SectionHeader>Sessões ativas</SectionHeader>
                {sessions.map((s, i) => (
                  <div
                    key={s.id}
                    className="flex items-start gap-3"
                    style={{
                      padding: '12px 0',
                      borderBottom: i < sessions.length - 1 ? '1px solid #f9fafb' : 'none',
                    }}
                  >
                    <div
                      className="shrink-0 flex items-center justify-center"
                      style={{ width: 28, height: 28, borderRadius: 8, background: '#f4f6f9' }}
                    >
                      <s.icon className="h-3.5 w-3.5" style={{ color: '#718096' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#0d1829' }}>{s.device}</span>
                        {s.current && (
                          <span
                            className="animate-current-badge"
                            style={{
                              background: '#f0fdf4',
                              color: '#10b981',
                              borderRadius: 4,
                              padding: '1px 6px',
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          >
                            atual
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: 13, color: '#a0aec0', marginTop: 2 }}>{s.location} · {s.lastActive}</p>
                    </div>
                    {!s.current && (
                      <button
                        className="shrink-0 transition-all duration-150"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          fontSize: 12,
                          fontWeight: 500,
                          color: '#ef4444',
                          cursor: 'pointer',
                          padding: '4px 8px',
                          borderRadius: 6,
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#fef2f2')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        onClick={() => toast({ title: 'Sessão encerrada' })}
                      >
                        Encerrar
                      </button>
                    )}
                  </div>
                ))}
                <div style={{ paddingTop: 14 }}>
                  {sessions.filter(s => !s.current).length > 0 ? (
                    <button
                      className="transition-colors duration-150"
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#ef4444',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#dc2626')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#ef4444')}
                      onClick={() => toast({ title: 'Todas as sessões foram encerradas' })}
                    >
                      <span className="flex items-center gap-1.5">
                        <LogOut className="h-3.5 w-3.5" />Encerrar outras sessões
                      </span>
                    </button>
                  ) : (
                    <p style={{ fontSize: 12, color: '#a0aec0' }}>Somente esta sessão ativa</p>
                  )}
                </div>
              </ProfileCard>
            </div>
          </div>
        </div>
      </div>

      {/* ── Password Dialog ──────────────────────── */}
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

      <ProfileEditDrawer open={editOpen} onOpenChange={setEditOpen} />
      <ActivityHistoryDialog open={historyOpen} onOpenChange={setHistoryOpen} activities={activityLog} />

      <style>{`
        @keyframes currentBadgePulse {
          0% { opacity: 0.7; }
          50% { opacity: 1; }
          100% { opacity: 0.7; }
        }
        .animate-current-badge {
          animation: currentBadgePulse 1.5s ease 1;
        }
      `}</style>
    </>
  );
}

/* ── Sub-components ───────────────────────────────────── */

function ProfileCard({ children, padding, id }: { children: React.ReactNode; padding?: boolean; id?: string }) {
  return (
    <div
      id={id}
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 14,
        overflow: 'hidden',
        ...(padding ? { padding: 20 } : {}),
      }}
    >
      {children}
    </div>
  );
}

function CardHeader({ title, badge }: { title: string; badge?: string }) {
  return (
    <div
      className="flex items-center justify-between"
      style={{ padding: '16px 20px 14px', borderBottom: '1px solid #f1f5f9' }}
    >
      <span style={{ fontSize: 14, fontWeight: 600, color: '#0d1829' }}>{title}</span>
      {badge && (
        <span
          style={{
            background: '#f4f6f9',
            color: '#718096',
            borderRadius: 20,
            padding: '2px 8px',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', color: '#a0aec0', letterSpacing: '0.06em', marginBottom: 16 }}>
      {children}
    </p>
  );
}

function StatPill({ icon: Icon, value, label }: { icon: React.ElementType; value: number; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="h-3.5 w-3.5" style={{ color: '#a0aec0' }} />
      <span style={{ fontSize: 13, fontWeight: 700, color: '#0d1829' }}>{value}</span>
      <span style={{ fontSize: 13, color: '#718096' }}>{label}</span>
    </div>
  );
}

function InfoField({ label, value, isLink }: { label: string; value: string; isLink?: boolean }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#a0aec0', letterSpacing: '0.06em' }}>{label}</p>
      {isLink ? (
        <a
          href={`mailto:${value}`}
          style={{ fontSize: 13, fontWeight: 500, color: '#0f1f3d', marginTop: 2, display: 'block' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#e8472a')}
          onMouseLeave={e => (e.currentTarget.style.color = '#0f1f3d')}
        >
          {value}
        </a>
      ) : (
        <p style={{ fontSize: 13, fontWeight: 500, color: '#0d1829', marginTop: 2 }}>{value}</p>
      )}
    </div>
  );
}
