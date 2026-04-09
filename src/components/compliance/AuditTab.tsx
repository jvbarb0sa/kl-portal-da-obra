import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronDown, Database, Download, FilePlus, FileEdit, Search, Trash2, Activity } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuditLogs, type AuditAction, type AuditPeriod, type AuditLogEntry } from '@/hooks/useAuditLogs';
import { useCountUp } from '@/hooks/useCountUp';

/* ── Constants ────────────────────────────────────────── */

const TABLE_LABELS: Record<string, string> = {
  projects: 'Projetos',
  stages: 'Etapas',
  clients: 'Clientes',
  costs: 'Custos',
  installments: 'Parcelas',
  payments: 'Pagamentos',
  documents: 'Documentos',
  approvals: 'Aprovações',
  calls: 'Reuniões',
  updates: 'Atualizações',
  comments: 'Comentários',
  checklist_items: 'Checklist',
  team_members: 'Equipe',
  profiles: 'Perfis',
  notifications: 'Notificações',
  user_roles: 'Papéis',
  client_users: 'Vínc. Clientes',
  conversations: 'Conversas',
  conversation_members: 'Membros Conv.',
  messages: 'Mensagens',
  message_reactions: 'Reações',
  message_reads: 'Leituras',
  project_photos: 'Fotos',
};

const ACTION_CONFIG: Record<AuditAction, { label: string; color: string; bg: string; Icon: typeof FilePlus }> = {
  INSERT: { label: 'Criação', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10', Icon: FilePlus },
  UPDATE: { label: 'Atualização', color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/10', Icon: FileEdit },
  DELETE: { label: 'Exclusão', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-500/10', Icon: Trash2 },
};

const DOT_COLORS: Record<AuditAction, string> = {
  INSERT: 'bg-emerald-500',
  UPDATE: 'bg-orange-500',
  DELETE: 'bg-red-500',
};

/* ── Metric Card ──────────────────────────────────────── */

function MetricCard({ label, value, accent }: { label: string; value: number; accent?: string }) {
  const animated = useCountUp(value);
  return (
    <div className="bg-card border border-border rounded-[6px] p-5 flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span className={`font-mono-data text-2xl font-bold ${accent || 'text-foreground'}`}>{animated}</span>
    </div>
  );
}

/* ── Entry Row ────────────────────────────────────────── */

function EntryRow({ entry }: { entry: AuditLogEntry }) {
  const [open, setOpen] = useState(false);
  const cfg = ACTION_CONFIG[entry.action];
  const tableLabel = TABLE_LABELS[entry.table_name] || entry.table_name;
  const time = format(parseISO(entry.created_at), 'HH:mm:ss');
  const shortId = entry.record_id.length > 8 ? entry.record_id.slice(0, 8) + '…' : entry.record_id;

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[6px] hover:bg-muted/50 transition-colors cursor-pointer text-left bg-transparent border-none"
      >
        {/* Dot */}
        <span className={`shrink-0 w-2 h-2 rounded-full ${DOT_COLORS[entry.action]}`} />

        {/* Action badge */}
        <span className={`shrink-0 inline-flex items-center gap-1 text-xs font-semibold rounded-[4px] px-2 py-0.5 ${cfg.bg} ${cfg.color}`}>
          <cfg.Icon className="h-3 w-3" />
          {cfg.label}
        </span>

        {/* Table + record */}
        <span className="text-sm font-medium text-foreground truncate">{tableLabel}</span>
        <span className="text-xs font-mono-data text-muted-foreground/70 shrink-0">#{shortId}</span>

        {/* Spacer */}
        <span className="flex-1" />

        {/* User */}
        <span className="text-xs text-muted-foreground truncate max-w-[120px]">{entry.user_name}</span>

        {/* Time */}
        <span className="text-xs font-mono-data text-muted-foreground/60 shrink-0">{time}</span>

        {/* Chevron */}
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground/50 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-5 mr-3 mb-2 p-3 rounded-[6px] bg-muted/40 border border-border/50">
              {entry.action === 'UPDATE' && entry.old_value && entry.new_value ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Antes</p>
                    <pre className="text-xs font-mono-data text-muted-foreground whitespace-pre-wrap break-all max-h-48 overflow-auto">
                      {JSON.stringify(entry.old_value, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Depois</p>
                    <pre className="text-xs font-mono-data text-foreground whitespace-pre-wrap break-all max-h-48 overflow-auto">
                      {JSON.stringify(entry.new_value, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                    {entry.action === 'INSERT' ? 'Dados criados' : 'Dados removidos'}
                  </p>
                  <pre className="text-xs font-mono-data text-foreground whitespace-pre-wrap break-all max-h-48 overflow-auto">
                    {JSON.stringify(entry.new_value || entry.old_value, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Main Component ───────────────────────────────────── */

export default function AuditTab() {
  const [actionFilter, setActionFilter] = useState<AuditAction | 'ALL'>('ALL');
  const [tableFilter, setTableFilter] = useState('all');
  const [period, setPeriod] = useState<AuditPeriod>('30');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(50);

  const { data, isLoading } = useAuditLogs({ actionFilter, tableFilter, period });

  const allEntries = data?.entries || [];
  const counts = data?.counts || { total: 0, inserts: 0, updates: 0, deletes: 0 };
  const availableTables = data?.tables || [];

  // Text search filter
  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return allEntries;
    const q = searchQuery.toLowerCase();
    return allEntries.filter(e =>
      e.table_name.toLowerCase().includes(q) ||
      e.record_id.toLowerCase().includes(q) ||
      e.user_name.toLowerCase().includes(q) ||
      (TABLE_LABELS[e.table_name] || '').toLowerCase().includes(q) ||
      ACTION_CONFIG[e.action].label.toLowerCase().includes(q)
    );
  }, [allEntries, searchQuery]);

  // Paginated entries
  const entries = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = filtered.length > visibleCount;

  // Reset page when filters change
  useEffect(() => { setVisibleCount(50); }, [actionFilter, tableFilter, period, searchQuery]);

  // Group by date
  const grouped = entries.reduce<Record<string, AuditLogEntry[]>>((acc, entry) => {
    const day = format(parseISO(entry.created_at), 'yyyy-MM-dd');
    (acc[day] ||= []).push(entry);
    return acc;
  }, {});

  const sortedDays = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  // CSV export
  const handleExport = () => {
    const header = 'Data,Ação,Tabela,Record ID,Usuário\n';
    const rows = entries.map(e =>
      `${format(parseISO(e.created_at), 'dd/MM/yyyy HH:mm:ss')},${e.action},${e.table_name},${e.record_id},${e.user_name}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_logs_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const actionTabs: { key: AuditAction | 'ALL'; label: string }[] = [
    { key: 'ALL', label: 'Todos' },
    { key: 'INSERT', label: 'Criação' },
    { key: 'UPDATE', label: 'Atualização' },
    { key: 'DELETE', label: 'Exclusão' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <Activity className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Auditoria</h2>
          </div>
          <p className="text-sm text-muted-foreground">Registro imutável de todas as operações em dados sensíveis.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport} disabled={entries.length === 0}>
          <Download className="h-3.5 w-3.5 mr-1.5" />Exportar CSV
        </Button>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Total de registros" value={counts.total} />
        <MetricCard label="Criações" value={counts.inserts} accent="text-emerald-600 dark:text-emerald-400" />
        <MetricCard label="Atualizações" value={counts.updates} accent="text-orange-600 dark:text-orange-400" />
        <MetricCard label="Exclusões" value={counts.deletes} accent="text-red-600 dark:text-red-400" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Action tabs */}
        <div className="flex bg-muted rounded-[6px] p-0.5">
          {actionTabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActionFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors cursor-pointer border-none ${
                actionFilter === tab.key
                  ? 'bg-background text-foreground shadow-sm'
                  : 'bg-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Table select */}
        <Select value={tableFilter} onValueChange={setTableFilter}>
          <SelectTrigger className="w-[180px] h-8 text-xs">
            <Database className="h-3 w-3 mr-1.5 text-muted-foreground" />
            <SelectValue placeholder="Todas as tabelas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as tabelas</SelectItem>
            {availableTables.map(t => (
              <SelectItem key={t} value={t}>{TABLE_LABELS[t] || t}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Period select */}
        <Select value={period} onValueChange={v => setPeriod(v as AuditPeriod)}>
          <SelectTrigger className="w-[130px] h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">7 dias</SelectItem>
            <SelectItem value="30">30 dias</SelectItem>
            <SelectItem value="90">90 dias</SelectItem>
            <SelectItem value="all">Todos</SelectItem>
          </SelectContent>
        </Select>

        {/* Search */}
        <div className="relative ml-auto">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
          <Input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar tabela, usuário, ID…"
            className="h-8 w-[220px] pl-8 text-xs"
          />
        </div>

        {/* Counter */}
        <span className="text-xs text-muted-foreground font-mono-data">
          {filtered.length > entries.length
            ? `${entries.length} de ${filtered.length} registros`
            : `${entries.length} registro${entries.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      {/* Timeline */}
      <div className="space-y-1">
        {isLoading && (
          <div className="flex items-center justify-center py-16 text-muted-foreground text-sm">
            Carregando logs…
          </div>
        )}

        {!isLoading && entries.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Activity className="h-8 w-8 mb-3 opacity-40" />
            <p className="text-sm font-medium">Nenhum registro encontrado</p>
            <p className="text-xs mt-1">Ajuste os filtros ou o período.</p>
          </div>
        )}

        {sortedDays.map(day => {
          const dayEntries = grouped[day];
          const formatted = format(parseISO(day), "dd 'de' MMMM, yyyy", { locale: ptBR });
          return (
            <div key={day}>
              {/* Date separator */}
              <div className="flex items-center gap-3 py-3 px-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{formatted}</span>
                <div className="flex-1 h-px bg-border" />
                <Badge variant="secondary" className="text-[10px] font-mono-data px-1.5 py-0 h-4">{dayEntries.length}</Badge>
              </div>

              {/* Entries */}
              {dayEntries.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02, duration: 0.2 }}
                >
                  <EntryRow entry={entry} />
                </motion.div>
              ))}
            </div>
          );
        })}

        {/* Load more */}
        {hasMore && (
          <div className="flex justify-center pt-4 pb-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setVisibleCount(prev => prev + 50)}
              className="text-xs"
            >
              Carregar mais ({filtered.length - visibleCount} restantes)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
