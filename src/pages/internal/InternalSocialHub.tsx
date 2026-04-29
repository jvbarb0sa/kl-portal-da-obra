import { FormEvent, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  BriefcaseBusiness,
  Camera,
  FileText,
  LockKeyhole,
  Megaphone,
  MessageSquareText,
  PlaySquare,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  UserRound,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/components/AuthProvider';
import { cn } from '@/lib/utils';

type SocialStatus = 'briefing' | 'production' | 'waiting_approval' | 'approved' | 'ready' | 'posted';
type SocialChannel = 'instagram' | 'linkedin' | 'both';
type CreativePriority = 'high' | 'medium' | 'low';

type SocialCreative = {
  id: string;
  title: string;
  campaign: string;
  channel: SocialChannel;
  format: string;
  owner: 'João' | 'Lucas';
  status: SocialStatus;
  priority: CreativePriority;
  plannedDate: string;
  postedDate?: string;
  caption: string;
  notes: string;
  postUrl?: string;
  checklist: { label: string; done: boolean }[];
  previewTone: 'primary' | 'info' | 'success' | 'warning' | 'neutral';
};

type CreativeForm = {
  title: string;
  campaign: string;
  channel: SocialChannel;
  format: string;
  owner: 'João' | 'Lucas';
  status: SocialStatus;
  priority: CreativePriority;
  plannedDate: string;
  caption: string;
  notes: string;
};

const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/klengenhariaeletrica',
  linkedin: 'https://www.linkedin.com/company/kl-engenharia-eletrica',
};

const statusMeta: Record<SocialStatus, { label: string; icon: LucideIcon; tone: string; dot: string }> = {
  briefing: {
    label: 'Briefing',
    icon: CircleDot,
    tone: 'bg-muted text-foreground border-border',
    dot: 'bg-muted-foreground',
  },
  production: {
    label: 'Em produção',
    icon: Zap,
    tone: 'bg-[hsl(var(--status-info)/0.12)] text-foreground border-[hsl(var(--status-info)/0.35)]',
    dot: 'bg-[hsl(var(--status-info))]',
  },
  waiting_approval: {
    label: 'Aguardando aprovação',
    icon: Timer,
    tone: 'bg-[hsl(var(--status-warning)/0.16)] text-foreground border-[hsl(var(--status-warning)/0.45)]',
    dot: 'bg-[hsl(var(--status-warning))]',
  },
  approved: {
    label: 'Aprovado',
    icon: BadgeCheck,
    tone: 'bg-[hsl(var(--status-success)/0.12)] text-foreground border-[hsl(var(--status-success)/0.35)]',
    dot: 'bg-[hsl(var(--status-success))]',
  },
  ready: {
    label: 'Pronto',
    icon: CheckCircle2,
    tone: 'bg-primary/10 text-foreground border-primary/35',
    dot: 'bg-primary',
  },
  posted: {
    label: 'Postado',
    icon: Send,
    tone: 'bg-card text-foreground border-border',
    dot: 'bg-foreground',
  },
};

const pipeline: SocialStatus[] = ['briefing', 'production', 'waiting_approval', 'approved', 'ready', 'posted'];

const initialCreatives: SocialCreative[] = [
  {
    id: 'cr-001',
    title: 'Bastidores da montagem em campo',
    campaign: 'Rotina KL em obra',
    channel: 'instagram',
    format: 'Reels',
    owner: 'João',
    status: 'posted',
    priority: 'high',
    plannedDate: '2026-04-24',
    postedDate: '2026-04-24',
    caption: 'Execução elétrica com precisão começa no planejamento e aparece no detalhe da montagem.',
    notes: 'Usar cortes rápidos, close nos painéis e fechamento com assinatura KL.',
    postUrl: SOCIAL_LINKS.instagram,
    checklist: [
      { label: 'Roteiro validado', done: true },
      { label: 'Vídeo editado', done: true },
      { label: 'Legenda revisada', done: true },
      { label: 'Publicado', done: true },
    ],
    previewTone: 'primary',
  },
  {
    id: 'cr-002',
    title: 'Segurança em painéis elétricos',
    campaign: 'Conteúdo técnico',
    channel: 'both',
    format: 'Carrossel',
    owner: 'Lucas',
    status: 'ready',
    priority: 'high',
    plannedDate: '2026-04-30',
    caption: 'Cinco pontos que reduzem risco operacional em painéis elétricos industriais.',
    notes: 'Peça pronta para Instagram e adaptação técnica para LinkedIn.',
    checklist: [
      { label: 'Tema definido', done: true },
      { label: 'Arte finalizada', done: true },
      { label: 'Copy aprovada', done: true },
      { label: 'Agendar publicação', done: false },
    ],
    previewTone: 'warning',
  },
  {
    id: 'cr-003',
    title: 'Case de eficiência energética',
    campaign: 'Autoridade LinkedIn',
    channel: 'linkedin',
    format: 'Post técnico',
    owner: 'João',
    status: 'approved',
    priority: 'medium',
    plannedDate: '2026-05-02',
    caption: 'Como a engenharia elétrica bem dimensionada melhora previsibilidade, segurança e custo operacional.',
    notes: 'Aprovado. Falta transformar o texto em versão final para publicação.',
    checklist: [
      { label: 'Dados organizados', done: true },
      { label: 'Texto aprovado', done: true },
      { label: 'Imagem de apoio', done: false },
      { label: 'Publicação agendada', done: false },
    ],
    previewTone: 'info',
  },
  {
    id: 'cr-004',
    title: 'Visita técnica em subestação',
    campaign: 'Prova operacional',
    channel: 'instagram',
    format: 'Story',
    owner: 'Lucas',
    status: 'waiting_approval',
    priority: 'medium',
    plannedDate: '2026-05-03',
    caption: 'Acompanhamento técnico de campo para garantir segurança antes da execução.',
    notes: 'Aguardando validação para publicar imagens do local.',
    checklist: [
      { label: 'Fotos selecionadas', done: true },
      { label: 'Cliente autorizado', done: false },
      { label: 'Texto revisado', done: true },
      { label: 'Publicação liberada', done: false },
    ],
    previewTone: 'success',
  },
  {
    id: 'cr-005',
    title: 'Gestão elétrica industrial',
    campaign: 'Educação de mercado',
    channel: 'linkedin',
    format: 'Artigo',
    owner: 'João',
    status: 'production',
    priority: 'low',
    plannedDate: '2026-05-07',
    caption: 'Por que a gestão elétrica precisa sair do modo reativo e entrar no ciclo de previsibilidade.',
    notes: 'Estrutura pronta; falta revisão técnica final do João.',
    checklist: [
      { label: 'Tópicos definidos', done: true },
      { label: 'Primeira versão escrita', done: true },
      { label: 'Revisão técnica', done: false },
      { label: 'Arte de capa', done: false },
    ],
    previewTone: 'neutral',
  },
  {
    id: 'cr-006',
    title: 'Checklist pré-energização',
    campaign: 'Série segurança',
    channel: 'both',
    format: 'Documento visual',
    owner: 'Lucas',
    status: 'briefing',
    priority: 'high',
    plannedDate: '2026-05-10',
    caption: 'Antes de energizar, confirme os pontos que protegem equipe, operação e patrimônio.',
    notes: 'Transformar checklist técnico em peça didática para redes.',
    checklist: [
      { label: 'Briefing inicial', done: true },
      { label: 'Validar tópicos', done: false },
      { label: 'Criar layout', done: false },
      { label: 'Aprovação final', done: false },
    ],
    previewTone: 'primary',
  },
];

function normalizeText(value?: string | null) {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function canAccessSocialHub(fullName?: string | null, email?: string | null) {
  const identity = `${normalizeText(fullName)} ${normalizeText(email)}`;
  return identity.includes('joao') || identity.includes('lucas');
}

function channelLabel(channel: SocialChannel) {
  if (channel === 'instagram') return 'Instagram';
  if (channel === 'linkedin') return 'LinkedIn';
  return 'Instagram + LinkedIn';
}

function channelIcon(channel: SocialChannel) {
  if (channel === 'instagram') return Camera;
  if (channel === 'linkedin') return BriefcaseBusiness;
  return Megaphone;
}

function priorityLabel(priority: CreativePriority) {
  if (priority === 'high') return 'Alta';
  if (priority === 'medium') return 'Média';
  return 'Baixa';
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(`${date}T12:00:00`));
}

function StatusBadge({ status }: { status: SocialStatus }) {
  const meta = statusMeta[status];
  const Icon = meta.icon;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-1 text-[11px] font-semibold', meta.tone)}>
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}

function ChannelBadge({ channel }: { channel: SocialChannel }) {
  const Icon = channelIcon(channel);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-card px-2 py-1 text-[11px] font-semibold text-foreground">
      <Icon className="h-3.5 w-3.5 text-primary" />
      {channelLabel(channel)}
    </span>
  );
}

function CreativePreview({ creative, compact = false }: { creative: SocialCreative; compact?: boolean }) {
  const Icon = channelIcon(creative.channel);
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[6px] border border-border bg-muted',
        compact ? 'h-20 w-24 shrink-0' : 'aspect-[16/10] w-full',
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,hsl(var(--card))_0%,hsl(var(--muted))_50%,hsl(var(--background))_100%)]" />
      <div className={cn(
        'absolute inset-x-0 top-0 h-1.5',
        creative.previewTone === 'primary' && 'bg-primary',
        creative.previewTone === 'info' && 'bg-[hsl(var(--status-info))]',
        creative.previewTone === 'success' && 'bg-[hsl(var(--status-success))]',
        creative.previewTone === 'warning' && 'bg-[hsl(var(--status-warning))]',
        creative.previewTone === 'neutral' && 'bg-foreground',
      )} />
      <div className="absolute inset-0 flex flex-col justify-between p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-[6px] border border-border bg-card px-2 py-1 text-[10px] font-bold uppercase text-foreground">
            {creative.format}
          </span>
          <Icon className="h-4 w-4 text-primary" />
        </div>
        {!compact && (
          <div>
            <p className="line-clamp-2 text-[13px] font-bold leading-tight text-foreground">{creative.title}</p>
            <p className="mt-1 text-[11px] font-medium text-muted-foreground">{creative.campaign}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({ title, value, description, icon: Icon, tone }: { title: string; value: number; description: string; icon: LucideIcon; tone: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[6px] border border-border bg-card p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{title}</p>
          <p className="mt-2 font-mono text-3xl font-bold leading-none text-foreground">{value}</p>
        </div>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-[6px] border', tone)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-4 text-[12px] font-medium leading-relaxed text-muted-foreground">{description}</p>
    </motion.div>
  );
}

function RestrictedSocialHub() {
  return (
    <div className="flex min-h-[calc(100vh-52px)] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-[6px] border border-border bg-card p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[6px] border border-border bg-muted">
          <LockKeyhole className="h-6 w-6 text-primary" />
        </div>
        <h1 className="mt-5 font-display text-xl font-semibold text-foreground">Acesso restrito</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          O Social HUB é uma área reservada para gestão estratégica de marketing da KL.
        </p>
      </div>
    </div>
  );
}

export default function InternalSocialHub() {
  const { profile, user } = useAuth();
  const hasAccess = canAccessSocialHub(profile?.full_name, user?.email);
  const [creatives, setCreatives] = useState<SocialCreative[]>(initialCreatives);
  const [selected, setSelected] = useState<SocialCreative | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<SocialStatus | 'all'>('all');
  const [channelFilter, setChannelFilter] = useState<SocialChannel | 'all'>('all');

  const metrics = useMemo(() => ({
    posted: creatives.filter((item) => item.status === 'posted').length,
    ready: creatives.filter((item) => item.status === 'ready').length,
    approved: creatives.filter((item) => item.status === 'approved').length,
    waiting: creatives.filter((item) => item.status === 'waiting_approval').length,
  }), [creatives]);

  const channelSplit = useMemo(() => ({
    instagram: creatives.filter((item) => item.channel === 'instagram' || item.channel === 'both').length,
    linkedin: creatives.filter((item) => item.channel === 'linkedin' || item.channel === 'both').length,
  }), [creatives]);

  const filteredCreatives = useMemo(() => {
    const normalizedQuery = normalizeText(query);
    return creatives
      .filter((item) => statusFilter === 'all' || item.status === statusFilter)
      .filter((item) => channelFilter === 'all' || item.channel === channelFilter || item.channel === 'both')
      .filter((item) => {
        if (!normalizedQuery) return true;
        return normalizeText(`${item.title} ${item.campaign} ${item.owner} ${item.format}`).includes(normalizedQuery);
      })
      .sort((a, b) => a.plannedDate.localeCompare(b.plannedDate));
  }, [channelFilter, creatives, query, statusFilter]);

  const upcoming = useMemo(() => creatives
    .filter((item) => item.status !== 'posted')
    .sort((a, b) => a.plannedDate.localeCompare(b.plannedDate))
    .slice(0, 4), [creatives]);

  const moveSelectedTo = (status: SocialStatus) => {
    if (!selected) return;
    const updated = { ...selected, status, postedDate: status === 'posted' ? new Date().toISOString().slice(0, 10) : selected.postedDate };
    setCreatives((current) => current.map((item) => (item.id === selected.id ? updated : item)));
    setSelected(updated);
  };

  if (!hasAccess) return <RestrictedSocialHub />;

  return (
    <div className="space-y-6 p-5 md:p-7">
      <section className="overflow-hidden rounded-[6px] border border-border bg-card">
        <div className="grid gap-6 p-5 md:grid-cols-[1.45fr_0.55fr] md:p-7">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-[6px] border border-primary/30 bg-primary/10 px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-foreground">
                <Megaphone className="h-4 w-4 text-primary" />
                Social HUB
              </span>
              <span className="inline-flex items-center gap-2 rounded-[6px] border border-border bg-muted px-3 py-1.5 text-[12px] font-semibold text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Acesso João e Lucas
              </span>
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl">
                Central de criativos, aprovações e publicações da KL.
              </h1>
              <p className="mt-3 max-w-2xl text-[14px] font-medium leading-relaxed text-muted-foreground">
                Controle executivo para transformar ideias em peças aprovadas, prontas e publicadas nos canais oficiais da empresa.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button className="gap-2" onClick={() => setSelected(creatives.find((item) => item.status !== 'posted') ?? creatives[0])}>
                <Sparkles className="h-4 w-4" />
                Novo criativo
              </Button>
              <Button variant="outline" className="gap-2" onClick={() => window.open(SOCIAL_LINKS.instagram, '_blank')}>
                <Camera className="h-4 w-4" />
                Instagram
              </Button>
              <Button variant="outline" className="gap-2" onClick={() => window.open(SOCIAL_LINKS.linkedin, '_blank')}>
                <BriefcaseBusiness className="h-4 w-4" />
                LinkedIn
              </Button>
            </div>
          </div>

          <div className="rounded-[6px] border border-border bg-background p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Ritmo da semana</p>
                <p className="mt-1 text-2xl font-bold text-foreground">{upcoming.length} entregas</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-border bg-card">
                <Target className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {upcoming.slice(0, 3).map((item) => (
                <button key={item.id} onClick={() => setSelected(item)} className="w-full rounded-[6px] border border-border bg-card p-3 text-left hover:border-primary/40">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[13px] font-semibold text-foreground">{item.title}</p>
                    <span className="text-[11px] font-bold text-muted-foreground">{formatDate(item.plannedDate)}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
                    <span className={cn('h-2 w-2 rounded-full', statusMeta[item.status].dot)} />
                    {statusMeta[item.status].label} · {item.format}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <KpiCard title="Postados" value={metrics.posted} description="Criativos já publicados nos canais oficiais." icon={Send} tone="border-border bg-foreground text-background" />
        <KpiCard title="Prontos" value={metrics.ready} description="Peças finalizadas aguardando janela de postagem." icon={CheckCircle2} tone="border-primary/35 bg-primary/10 text-primary" />
        <KpiCard title="Aprovados" value={metrics.approved} description="Conteúdos liberados para finalização ou agenda." icon={BadgeCheck} tone="border-[hsl(var(--status-success)/0.35)] bg-[hsl(var(--status-success)/0.12)] text-[hsl(var(--status-success))]" />
        <KpiCard title="Aguardando aprovação" value={metrics.waiting} description="Itens que precisam de decisão antes de avançar." icon={AlertCircle} tone="border-[hsl(var(--status-warning)/0.45)] bg-[hsl(var(--status-warning)/0.16)] text-[hsl(var(--status-warning))]" />
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[6px] border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">Distribuição por canal</h2>
              <p className="mt-1 text-[12px] font-medium text-muted-foreground">Volume de criativos planejados por rede.</p>
            </div>
            <PlaySquare className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-5 space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-[12px] font-semibold text-foreground">
                <span className="inline-flex items-center gap-2"><Camera className="h-4 w-4 text-primary" />Instagram</span>
                <span className="font-mono">{channelSplit.instagram}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-[6px] bg-muted"><div className="h-full rounded-[6px] bg-primary" style={{ width: `${Math.min(100, channelSplit.instagram * 16)}%` }} /></div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-[12px] font-semibold text-foreground">
                <span className="inline-flex items-center gap-2"><BriefcaseBusiness className="h-4 w-4 text-primary" />LinkedIn</span>
                <span className="font-mono">{channelSplit.linkedin}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-[6px] bg-muted"><div className="h-full rounded-[6px] bg-[hsl(var(--status-info))]" style={{ width: `${Math.min(100, channelSplit.linkedin * 16)}%` }} /></div>
            </div>
          </div>
        </div>

        <div className="rounded-[6px] border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">Próximas publicações</h2>
              <p className="mt-1 text-[12px] font-medium text-muted-foreground">Agenda rápida para não perder o timing.</p>
            </div>
            <CalendarDays className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {upcoming.map((item) => (
              <button key={item.id} onClick={() => setSelected(item)} className="rounded-[6px] border border-border bg-background p-3 text-left hover:border-primary/40">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-foreground">{item.title}</p>
                    <p className="mt-1 text-[11px] font-medium text-muted-foreground">{item.format} · {item.owner}</p>
                  </div>
                  <span className="rounded-[6px] border border-border bg-card px-2 py-1 text-[11px] font-bold text-foreground">{formatDate(item.plannedDate)}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge status={item.status} />
                  <ChannelBadge channel={item.channel} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-[6px] border border-border bg-card p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">Pipeline criativo</h2>
            <p className="mt-1 text-[12px] font-medium text-muted-foreground">Da ideia ao post publicado, sem perder aprovações no caminho.</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-[6px] border border-border bg-background px-3 py-2 text-[12px] font-semibold text-muted-foreground">
            <Clock3 className="h-4 w-4 text-primary" />
            {creatives.length} criativos no fluxo
          </div>
        </div>

        <div className="mt-5 grid gap-3 xl:grid-cols-6">
          {pipeline.map((status) => {
            const items = creatives.filter((item) => item.status === status);
            return (
              <div key={status} className="min-h-[220px] rounded-[6px] border border-border bg-background p-3">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2.5 w-2.5 rounded-full', statusMeta[status].dot)} />
                    <p className="text-[12px] font-bold text-foreground">{statusMeta[status].label}</p>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-muted-foreground">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((item) => (
                    <button key={item.id} onClick={() => setSelected(item)} className="w-full rounded-[6px] border border-border bg-card p-2 text-left hover:border-primary/40">
                      <CreativePreview creative={item} />
                      <p className="mt-2 line-clamp-2 text-[12px] font-semibold leading-snug text-foreground">{item.title}</p>
                      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
                        <span>{item.owner}</span>
                        <span>{formatDate(item.plannedDate)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-[6px] border border-border bg-card p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">Biblioteca de criativos</h2>
            <p className="mt-1 text-[12px] font-medium text-muted-foreground">Busca, filtros e reconhecimento rápido das peças.</p>
          </div>
          <div className="flex flex-col gap-2 md:flex-row">
            <div className="relative md:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar criativo..." className="bg-card pl-9 placeholder:text-muted-foreground" />
            </div>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as SocialStatus | 'all')} className="h-9 rounded-[6px] border border-input bg-card px-3 text-sm font-medium text-foreground">
              <option value="all">Todos os status</option>
              {pipeline.map((status) => <option key={status} value={status}>{statusMeta[status].label}</option>)}
            </select>
            <select value={channelFilter} onChange={(event) => setChannelFilter(event.target.value as SocialChannel | 'all')} className="h-9 rounded-[6px] border border-input bg-card px-3 text-sm font-medium text-foreground">
              <option value="all">Todos os canais</option>
              <option value="instagram">Instagram</option>
              <option value="linkedin">LinkedIn</option>
              <option value="both">Ambos</option>
            </select>
          </div>
        </div>

        <div className="mt-5 grid gap-3">
          {filteredCreatives.map((item) => (
            <button key={item.id} onClick={() => setSelected(item)} className="grid gap-3 rounded-[6px] border border-border bg-background p-3 text-left hover:border-primary/40 md:grid-cols-[96px_1fr_auto] md:items-center">
              <CreativePreview creative={item} compact />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[14px] font-bold text-foreground">{item.title}</p>
                  <span className="rounded-[6px] border border-border bg-card px-2 py-1 text-[11px] font-semibold text-muted-foreground">{item.format}</span>
                </div>
                <p className="mt-1 text-[12px] font-medium text-muted-foreground">{item.campaign} · Responsável: {item.owner}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge status={item.status} />
                  <ChannelBadge channel={item.channel} />
                  <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-card px-2 py-1 text-[11px] font-semibold text-foreground">
                    <Target className="h-3.5 w-3.5 text-primary" />
                    Prioridade {priorityLabel(item.priority)}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[12px] font-bold text-foreground md:justify-end">
                <CalendarDays className="h-4 w-4 text-primary" />
                {formatDate(item.plannedDate)}
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </button>
          ))}
        </div>
      </section>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[88vh] max-w-4xl overflow-y-auto p-0">
          {selected && (
            <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="border-b border-border bg-background p-5 lg:border-b-0 lg:border-r">
                <CreativePreview creative={selected} />
                <div className="mt-4 flex flex-wrap gap-2">
                  <StatusBadge status={selected.status} />
                  <ChannelBadge channel={selected.channel} />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-[6px] border border-border bg-card p-3">
                    <UserRound className="h-4 w-4 text-primary" />
                    <p className="mt-2 text-[11px] font-bold uppercase text-muted-foreground">Responsável</p>
                    <p className="text-[13px] font-semibold text-foreground">{selected.owner}</p>
                  </div>
                  <div className="rounded-[6px] border border-border bg-card p-3">
                    <CalendarDays className="h-4 w-4 text-primary" />
                    <p className="mt-2 text-[11px] font-bold uppercase text-muted-foreground">Data</p>
                    <p className="text-[13px] font-semibold text-foreground">{formatDate(selected.plannedDate)}</p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <DialogHeader>
                  <DialogTitle className="pr-8 text-xl text-foreground">{selected.title}</DialogTitle>
                </DialogHeader>
                <p className="mt-2 text-[13px] font-medium text-muted-foreground">{selected.campaign} · {selected.format}</p>

                <div className="mt-5 space-y-4">
                  <div className="rounded-[6px] border border-border bg-background p-4">
                    <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                      <MessageSquareText className="h-4 w-4 text-primary" />
                      Copy sugerida
                    </div>
                    <p className="mt-3 text-[14px] font-medium leading-relaxed text-foreground">{selected.caption}</p>
                  </div>

                  <div className="rounded-[6px] border border-border bg-background p-4">
                    <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                      <FileText className="h-4 w-4 text-primary" />
                      Observações internas
                    </div>
                    <p className="mt-3 text-[13px] font-medium leading-relaxed text-muted-foreground">{selected.notes}</p>
                  </div>

                  <div className="rounded-[6px] border border-border bg-background p-4">
                    <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      Checklist
                    </div>
                    <div className="mt-3 space-y-2">
                      {selected.checklist.map((item) => (
                        <div key={item.label} className="flex items-center gap-2 text-[13px] font-medium text-foreground">
                          <span className={cn('flex h-5 w-5 items-center justify-center rounded-[6px] border', item.done ? 'border-[hsl(var(--status-success)/0.4)] bg-[hsl(var(--status-success)/0.12)] text-[hsl(var(--status-success))]' : 'border-border bg-card text-muted-foreground')}>
                            {item.done && <CheckCircle2 className="h-3.5 w-3.5" />}
                          </span>
                          {item.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => moveSelectedTo('approved')} disabled={selected.status === 'approved'}>
                      <BadgeCheck className="h-4 w-4" />
                      Marcar aprovado
                    </Button>
                    <Button variant="outline" onClick={() => moveSelectedTo('ready')} disabled={selected.status === 'ready'}>
                      <CheckCircle2 className="h-4 w-4" />
                      Marcar pronto
                    </Button>
                    <Button onClick={() => moveSelectedTo('posted')} disabled={selected.status === 'posted'}>
                      <Send className="h-4 w-4" />
                      Marcar postado
                    </Button>
                    {selected.postUrl && (
                      <Button variant="ghost" onClick={() => window.open(selected.postUrl, '_blank')}>
                        <ArrowUpRight className="h-4 w-4" />
                        Abrir post
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
