import { useEffect, useState } from 'react';
import { useCguLookup, type CguData } from '@/hooks/useCguLookup';
import {
  ShieldAlert, ShieldCheck, FileText, Gavel, Loader2, AlertTriangle, ChevronDown, ChevronUp,
} from 'lucide-react';

interface CguPanelProps {
  cnpj: string | null | undefined;
}

function formatDate(d?: string) {
  if (!d) return '—';
  try {
    return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');
  } catch {
    return d;
  }
}

function formatCurrency(v?: number) {
  if (!v) return '—';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

export function CguPanel({ cnpj }: CguPanelProps) {
  const { lookup, data, loading, error } = useCguLookup();
  const [expanded, setExpanded] = useState<'sanctions' | 'contracts' | 'bids' | null>(null);

  useEffect(() => {
    if (cnpj) {
      lookup(cnpj);
    }
  }, [cnpj, lookup]);

  if (!cnpj) {
    return (
      <div className="rounded-xl border border-border bg-muted/30 p-6 text-center">
        <ShieldAlert className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">CNPJ não cadastrado para consulta CGU</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 flex items-center justify-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Consultando Portal da Transparência...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const totalSanctions = data.sanctions.ceis.length + data.sanctions.cnep.length + data.sanctions.cepim.length;

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Sanctions */}
        <button
          onClick={() => setExpanded(expanded === 'sanctions' ? null : 'sanctions')}
          className={`rounded-xl border p-4 text-left transition-all hover:shadow-sm ${
            data.hasSanctions
              ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/20'
              : 'border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20'
          }`}
        >
          <div className="flex items-center justify-between">
            {data.hasSanctions ? (
              <ShieldAlert className="h-5 w-5 text-amber-600" />
            ) : (
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
            )}
            {expanded === 'sanctions' ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
          <p className="text-2xl font-bold mt-2" style={{ color: data.hasSanctions ? '#92400e' : '#047857' }}>
            {totalSanctions}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {totalSanctions === 0 ? 'Sem sanções' : `Sanção(ões) ativa(s)`}
          </p>
        </button>

        {/* Contracts */}
        <button
          onClick={() => setExpanded(expanded === 'contracts' ? null : 'contracts')}
          className="rounded-xl border border-border bg-card p-4 text-left transition-all hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <FileText className="h-5 w-5 text-blue-600" />
            {expanded === 'contracts' ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
          <p className="text-2xl font-bold text-foreground mt-2">{data.contratos.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Contrato(s) federal(is)</p>
        </button>

        {/* Bids */}
        <button
          onClick={() => setExpanded(expanded === 'bids' ? null : 'bids')}
          className="rounded-xl border border-border bg-card p-4 text-left transition-all hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <Gavel className="h-5 w-5 text-purple-600" />
            {expanded === 'bids' ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
          <p className="text-2xl font-bold text-foreground mt-2">{data.licitacoes.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Licitação(ões)</p>
        </button>
      </div>

      {/* Expanded detail panels */}
      {expanded === 'sanctions' && totalSanctions > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 dark:bg-amber-950/10 p-4 space-y-3">
          <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-200">Detalhes das sanções</h4>
          {data.sanctions.ceis.map((s, i) => (
            <div key={`ceis-${i}`} className="rounded-lg bg-white dark:bg-card border border-amber-200/50 p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">CEIS</span>
                <span className="text-xs text-muted-foreground">{s.tipoSancao?.descricaoResumida || 'Sanção'}</span>
              </div>
              <p className="text-xs text-foreground">{s.orgaoSancionador?.nome || '—'}</p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {formatDate(s.dataInicioSancao)} → {formatDate(s.dataFimSancao)}
              </p>
            </div>
          ))}
          {data.sanctions.cnep.map((s, i) => (
            <div key={`cnep-${i}`} className="rounded-lg bg-white dark:bg-card border border-amber-200/50 p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase bg-red-200 text-red-900 px-1.5 py-0.5 rounded">CNEP</span>
                <span className="text-xs text-muted-foreground">{s.tipoSancao?.descricaoResumida || 'Punição'}</span>
              </div>
              <p className="text-xs text-foreground">{s.orgaoSancionador?.nome || '—'}</p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {formatDate(s.dataInicioSancao)} → {formatDate(s.dataFimSancao)}
              </p>
            </div>
          ))}
          {data.sanctions.cepim.map((s, i) => (
            <div key={`cepim-${i}`} className="rounded-lg bg-white dark:bg-card border border-amber-200/50 p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase bg-orange-200 text-orange-900 px-1.5 py-0.5 rounded">CEPIM</span>
              </div>
              <p className="text-xs text-foreground">{s.orgaoSancionador?.nome || '—'}</p>
            </div>
          ))}
        </div>
      )}

      {expanded === 'contracts' && data.contratos.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Contratos federais</h4>
          {data.contratos.slice(0, 10).map((c, i) => (
            <div key={i} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-foreground">{c.numero || `Contrato #${i + 1}`}</span>
                <span className="text-xs font-semibold text-blue-600">{formatCurrency(c.valorInicial)}</span>
              </div>
              <p className="text-[11px] text-muted-foreground line-clamp-2">{c.objeto || '—'}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {c.orgaoSuperior?.nome || c.unidadeGestora?.nome || '—'} · {formatDate(c.dataInicioVigencia)} → {formatDate(c.dataFimVigencia)}
              </p>
            </div>
          ))}
          {data.contratos.length > 10 && (
            <p className="text-xs text-muted-foreground text-center">
              e mais {data.contratos.length - 10} contrato(s)...
            </p>
          )}
        </div>
      )}

      {expanded === 'bids' && data.licitacoes.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Licitações</h4>
          {data.licitacoes.slice(0, 10).map((l, i) => (
            <div key={i} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-foreground">{l.numero || `Licitação #${i + 1}`}</span>
                <span className="text-xs font-semibold text-purple-600">{formatCurrency(l.valorLicitacao)}</span>
              </div>
              <p className="text-[11px] text-muted-foreground line-clamp-2">{l.objeto || '—'}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-muted-foreground">{l.modalidadeLicitacao?.descricao || '—'}</span>
                {l.situacaoLicitacao?.descricao && (
                  <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{l.situacaoLicitacao.descricao}</span>
                )}
              </div>
            </div>
          ))}
          {data.licitacoes.length > 10 && (
            <p className="text-xs text-muted-foreground text-center">
              e mais {data.licitacoes.length - 10} licitação(ões)...
            </p>
          )}
        </div>
      )}

      <p className="text-[10px] text-muted-foreground text-center">
        Dados do Portal da Transparência (CGU) · Governo Federal
      </p>
    </div>
  );
}
