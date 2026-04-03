import { useEffect, useState } from 'react';
import { useCguLookup, type UnifiedCnpjData } from '@/hooks/useCguLookup';
import {
  ShieldAlert, ShieldCheck, FileText, Gavel, Loader2, AlertTriangle,
  ChevronDown, CheckCircle, AlertCircle, Building2,
} from 'lucide-react';

interface CguPanelProps {
  cnpj: string | null | undefined;
}

type SectionId = 'supplier' | 'sanctions' | 'contracts' | 'bids';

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
  const [expanded, setExpanded] = useState<SectionId | null>(null);

  const toggle = (id: SectionId) => setExpanded(prev => prev === id ? null : id);

  useEffect(() => {
    if (cnpj) lookup(cnpj);
  }, [cnpj, lookup]);

  if (!cnpj) {
    return (
      <div className="rounded-[6px] border border-border bg-muted/30 p-6 text-center">
        <ShieldAlert className="h-7 w-7 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">CNPJ não cadastrado para consulta CGU</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-[6px] border border-border bg-card p-6 flex items-center justify-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Consultando BrasilAPI + Portal da Transparência...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[6px] border border-destructive/30 bg-destructive/5 p-4 flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const totalSanctions = data.sanctions.ceis.length + data.sanctions.cnep.length + data.sanctions.cepim.length;
  const cv = data.crossValidation;
  const supplierName = data.brasilApi?.razao_social || data.fornecedor?.nome || '—';

  return (
    <div className="space-y-3">
      {/* Cross-validation badge */}
      {cv && (
        <div className={`rounded-[6px] border px-3 py-2.5 flex items-start gap-2 ${
          cv.validated
            ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20'
            : cv.divergences.length > 0
              ? 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20'
              : 'border-border bg-muted/30'
        }`}>
          {cv.validated ? (
            <>
              <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium leading-relaxed">
                Dados validados — BrasilAPI e CGU concordam
              </p>
            </>
          ) : cv.divergences.length > 0 ? (
            <>
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">Divergência entre fontes</p>
                {cv.divergences.map((d, i) => (
                  <p key={i} className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">{d}</p>
                ))}
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {!cv.brasilApiAvailable && !cv.cguFornecedorAvailable
                  ? 'Dados cadastrais indisponíveis nas duas fontes'
                  : !cv.cguFornecedorAvailable
                    ? 'Dados apenas da BrasilAPI (CGU indisponível)'
                    : 'Dados apenas da CGU (BrasilAPI indisponível)'}
              </p>
            </>
          )}
        </div>
      )}

      {/* Vertical accordion list */}
      <div className="rounded-[6px] border border-border bg-card overflow-hidden divide-y divide-border">
        {/* Supplier row */}
        <AccordionRow
          icon={<Building2 className="h-4 w-4 text-muted-foreground" />}
          label="Dados cadastrais"
          value={<span className="text-xs font-medium text-foreground truncate max-w-[180px] block text-right">{supplierName}</span>}
          isOpen={expanded === 'supplier'}
          onToggle={() => toggle('supplier')}
        >
          <SupplierDetail data={data} />
        </AccordionRow>

        {/* Sanctions row */}
        <AccordionRow
          icon={data.hasSanctions
            ? <ShieldAlert className="h-4 w-4 text-amber-600" />
            : <ShieldCheck className="h-4 w-4 text-emerald-600" />
          }
          label="Sanções"
          value={
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
              data.hasSanctions
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
            }`}>
              {totalSanctions}{!data.hasSanctions && <span className="font-normal">ok</span>}
            </span>
          }
          isOpen={expanded === 'sanctions'}
          onToggle={() => toggle('sanctions')}
        >
          {totalSanctions > 0 ? <SanctionsDetail data={data} /> : (
            <p className="text-xs text-muted-foreground py-1">Nenhuma sanção encontrada nos cadastros CEIS, CNEP e CEPIM.</p>
          )}
        </AccordionRow>

        {/* Contracts row */}
        <AccordionRow
          icon={<FileText className="h-4 w-4 text-blue-600" />}
          label="Contratos federais"
          value={<span className="text-xs font-semibold text-foreground tabular-nums">{data.contratos.length}</span>}
          isOpen={expanded === 'contracts'}
          onToggle={() => toggle('contracts')}
        >
          {data.contratos.length > 0 ? <ContractsDetail data={data} /> : (
            <p className="text-xs text-muted-foreground py-1">Nenhum contrato federal encontrado.</p>
          )}
        </AccordionRow>

        {/* Bids row */}
        <AccordionRow
          icon={<Gavel className="h-4 w-4 text-purple-600" />}
          label="Licitações"
          value={<span className="text-xs font-semibold text-foreground tabular-nums">{data.licitacoes.length}</span>}
          isOpen={expanded === 'bids'}
          onToggle={() => toggle('bids')}
        >
          {data.licitacoes.length > 0 ? <BidsDetail data={data} /> : (
            <p className="text-xs text-muted-foreground py-1">Nenhuma licitação encontrada.</p>
          )}
        </AccordionRow>
      </div>

      <p className="text-[10px] text-muted-foreground text-center">
        Dados cruzados: BrasilAPI (Receita Federal) + Portal da Transparência (CGU) · Governo Federal
      </p>
    </div>
  );
}

/* ── Accordion Row ── */

function AccordionRow({
  icon, label, value, isOpen, onToggle, children,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-muted/50"
      >
        <span className="shrink-0">{icon}</span>
        <span className="text-sm font-medium text-foreground flex-1">{label}</span>
        <span className="shrink-0">{value}</span>
        <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="px-3.5 pb-3 pt-0">
          {children}
        </div>
      )}
    </div>
  );
}

/* ── Detail sections ── */

function SupplierDetail({ data }: { data: UnifiedCnpjData }) {
  return (
    <div className="space-y-3">
      {data.brasilApi && (
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">BrasilAPI (Receita Federal)</p>
          <div className="space-y-1.5">
            {data.brasilApi.razao_social && <Field label="Razão Social" value={data.brasilApi.razao_social} />}
            {data.brasilApi.nome_fantasia && <Field label="Nome Fantasia" value={data.brasilApi.nome_fantasia} />}
            {data.brasilApi.descricao_situacao_cadastral && <Field label="Situação" value={data.brasilApi.descricao_situacao_cadastral} />}
            {data.brasilApi.porte && <Field label="Porte" value={data.brasilApi.porte} />}
            {data.brasilApi.cnae_fiscal_descricao && <Field label="Atividade Principal" value={data.brasilApi.cnae_fiscal_descricao} />}
            {data.brasilApi.natureza_juridica && <Field label="Natureza Jurídica" value={data.brasilApi.natureza_juridica} />}
            {data.brasilApi.capital_social != null && data.brasilApi.capital_social > 0 && (
              <Field label="Capital Social" value={formatCurrency(data.brasilApi.capital_social)} />
            )}
          </div>
          {data.brasilApi.qsa && data.brasilApi.qsa.length > 0 && (
            <div className="mt-2">
              <p className="text-[10px] uppercase text-muted-foreground font-semibold mb-1">Quadro Societário</p>
              {data.brasilApi.qsa.slice(0, 5).map((s, i) => (
                <p key={i} className="text-[11px] text-foreground">
                  {s.nome} <span className="text-muted-foreground">— {s.qual}</span>
                </p>
              ))}
              {data.brasilApi.qsa.length > 5 && (
                <p className="text-[10px] text-muted-foreground">e mais {data.brasilApi.qsa.length - 5} sócio(s)...</p>
              )}
            </div>
          )}
        </div>
      )}

      {data.fornecedor && (
        <div className="space-y-2 pt-3 border-t border-border">
          <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">CGU (Fornecedor Federal)</p>
          <div className="space-y-1.5">
            {data.fornecedor.nome && <Field label="Nome" value={data.fornecedor.nome} />}
            {data.fornecedor.nomeFantasia && <Field label="Fantasia" value={data.fornecedor.nomeFantasia} />}
            {data.fornecedor.uf && (
              <Field label="UF" value={`${data.fornecedor.uf}${data.fornecedor.municipio ? ` — ${data.fornecedor.municipio}` : ''}`} />
            )}
            {data.fornecedor.naturezaJuridica && <Field label="Natureza Jurídica" value={data.fornecedor.naturezaJuridica} />}
          </div>
        </div>
      )}

      {!data.brasilApi && !data.fornecedor && (
        <p className="text-xs text-muted-foreground">Dados cadastrais indisponíveis</p>
      )}
    </div>
  );
}

function SanctionsDetail({ data }: { data: UnifiedCnpjData }) {
  return (
    <div className="space-y-2">
      {data.sanctions.ceis.map((s, i) => (
        <SanctionCard key={`ceis-${i}`} type="CEIS" typeColor="bg-amber-200 text-amber-900" sanction={s} />
      ))}
      {data.sanctions.cnep.map((s, i) => (
        <SanctionCard key={`cnep-${i}`} type="CNEP" typeColor="bg-red-200 text-red-900" sanction={s} />
      ))}
      {data.sanctions.cepim.map((s, i) => (
        <div key={`cepim-${i}`} className="rounded-[6px] border border-border p-2.5">
          <span className="text-[10px] font-bold uppercase bg-orange-200 text-orange-900 px-1.5 py-0.5 rounded">CEPIM</span>
          <p className="text-xs text-foreground mt-1">{s.orgaoSancionador?.nome || '—'}</p>
        </div>
      ))}
    </div>
  );
}

function SanctionCard({ type, typeColor, sanction }: { type: string; typeColor: string; sanction: any }) {
  return (
    <div className="rounded-[6px] border border-border p-2.5">
      <div className="flex items-center gap-2 mb-1">
        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${typeColor}`}>{type}</span>
        <span className="text-xs text-muted-foreground">{sanction.tipoSancao?.descricaoResumida || 'Sanção'}</span>
      </div>
      <p className="text-xs text-foreground">{sanction.orgaoSancionador?.nome || '—'}</p>
      <p className="text-[11px] text-muted-foreground mt-1">
        {formatDate(sanction.dataInicioSancao)} → {formatDate(sanction.dataFimSancao)}
      </p>
    </div>
  );
}

function ContractsDetail({ data }: { data: UnifiedCnpjData }) {
  return (
    <div className="space-y-2">
      {data.contratos.slice(0, 10).map((c, i) => (
        <div key={i} className="rounded-[6px] border border-border p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-foreground">{c.numero || `Contrato #${i + 1}`}</span>
            <span className="text-xs font-semibold text-blue-600 tabular-nums">{formatCurrency(c.valorInicial)}</span>
          </div>
          <p className="text-[11px] text-muted-foreground line-clamp-2">{c.objeto || '—'}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            {c.orgaoSuperior?.nome || c.unidadeGestora?.nome || '—'} · {formatDate(c.dataInicioVigencia)} → {formatDate(c.dataFimVigencia)}
          </p>
        </div>
      ))}
      {data.contratos.length > 10 && (
        <p className="text-xs text-muted-foreground text-center">e mais {data.contratos.length - 10} contrato(s)...</p>
      )}
    </div>
  );
}

function BidsDetail({ data }: { data: UnifiedCnpjData }) {
  return (
    <div className="space-y-2">
      {data.licitacoes.slice(0, 10).map((l, i) => (
        <div key={i} className="rounded-[6px] border border-border p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-foreground">{l.numero || `Licitação #${i + 1}`}</span>
            <span className="text-xs font-semibold text-purple-600 tabular-nums">{formatCurrency(l.valorLicitacao)}</span>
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
        <p className="text-xs text-muted-foreground text-center">e mais {data.licitacoes.length - 10} licitação(ões)...</p>
      )}
    </div>
  );
}

/* ── Field helper ── */

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <p className="text-[10px] uppercase text-muted-foreground font-semibold shrink-0">{label}</p>
      <p className="text-xs text-foreground text-right">{value}</p>
    </div>
  );
}
