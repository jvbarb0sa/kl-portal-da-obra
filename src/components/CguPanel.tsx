import { useEffect, useState } from 'react';
import { useCguLookup, type UnifiedCnpjData } from '@/hooks/useCguLookup';
import {
  ShieldAlert, ShieldCheck, FileText, Gavel, Loader2, AlertTriangle,
  ChevronDown, CheckCircle, AlertCircle, Building2, Search,
} from 'lucide-react';

interface CguPanelProps {
  cnpj: string | null | undefined;
}

type SectionId = 'supplier' | 'sanctions' | 'contracts' | 'bids';

function formatDate(d?: string) {
  if (!d) return '-';
  try {
    return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');
  } catch {
    return d;
  }
}

function formatCurrency(v?: number) {
  if (!v) return '-';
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
        <ShieldAlert className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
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
  const supplierName = data.brasilApi?.razao_social || data.fornecedor?.nome || '-';

  return (
    <div className="space-y-2.5">
      {/* Cross-validation badge - compact */}
      {cv && (
        <div className={`rounded-[6px] border px-3 py-2 flex items-center gap-2 ${
          cv.validated
            ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20'
            : cv.divergences.length > 0
              ? 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20'
              : 'border-border bg-muted/20'
        }`}>
          {cv.validated ? (
            <>
              <CheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                Dados validados - BrasilAPI e CGU concordam
              </p>
            </>
          ) : cv.divergences.length > 0 ? (
            <>
              <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">Divergência entre fontes</p>
                {cv.divergences.map((d, i) => (
                  <p key={i} className="text-[10px] text-amber-600 dark:text-amber-400 leading-tight">{d}</p>
                ))}
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <p className="text-[11px] text-muted-foreground">
                {!cv.brasilApiAvailable && !cv.cguFornecedorAvailable
                  ? 'Dados cadastrais indisponíveis nas duas fontes'
                  : !cv.cguFornecedorAvailable
                    ? cv.cguFornecedorReason === 'not_found'
                      ? 'Empresa não cadastrada como fornecedora federal - dados apenas da BrasilAPI'
                      : cv.cguFornecedorReason === 'server_error' || cv.cguFornecedorReason === 'network_error'
                        ? 'API do Portal da Transparência fora do ar - dados apenas da BrasilAPI'
                        : 'Dados apenas da BrasilAPI (CGU indisponível)'
                    : !cv.brasilApiAvailable
                      ? cv.brasilApiReason === 'not_found'
                        ? 'CNPJ não encontrado na BrasilAPI - dados apenas da CGU'
                        : 'BrasilAPI indisponível - dados apenas da CGU'
                      : 'Validação cruzada parcial'}
              </p>
            </>
          )}
        </div>
      )}

      {/* Accordion list */}
      <div className="rounded-[6px] border border-border bg-card overflow-hidden divide-y divide-border">
        <AccordionRow
          icon={<Building2 className="h-4 w-4 text-muted-foreground" />}
          label="Dados cadastrais"
          value={<span className="text-[11px] font-medium text-muted-foreground truncate max-w-[160px] block text-right">{supplierName}</span>}
          isOpen={expanded === 'supplier'}
          onToggle={() => toggle('supplier')}
        >
          <SupplierDetail data={data} />
        </AccordionRow>

        <AccordionRow
          icon={data.hasSanctions
            ? <ShieldAlert className="h-4 w-4 text-amber-600" />
            : <ShieldCheck className="h-4 w-4 text-emerald-600" />
          }
          label="Sanções"
          value={
            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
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
            <EmptyDetail icon={<ShieldCheck className="h-4 w-4 text-emerald-500" />} text="Nenhuma sanção encontrada nos cadastros CEIS, CNEP e CEPIM." />
          )}
        </AccordionRow>

        <AccordionRow
          icon={<FileText className="h-4 w-4 text-blue-600" />}
          label="Contratos federais"
          value={<span className="text-[11px] font-semibold text-foreground tabular-nums">{data.contratos.length}</span>}
          isOpen={expanded === 'contracts'}
          onToggle={() => toggle('contracts')}
        >
          {data.contratos.length > 0 ? <ContractsDetail data={data} /> : (
            <EmptyDetail icon={<FileText className="h-4 w-4 text-muted-foreground" />} text="Nenhum contrato federal encontrado." />
          )}
        </AccordionRow>

        <AccordionRow
          icon={<Gavel className="h-4 w-4 text-purple-600" />}
          label="Licitações"
          value={<span className="text-[11px] font-semibold text-foreground tabular-nums">{data.licitacoes.length}</span>}
          isOpen={expanded === 'bids'}
          onToggle={() => toggle('bids')}
        >
          {data.licitacoes.length > 0 ? <BidsDetail data={data} /> : (
            <EmptyDetail icon={<Search className="h-4 w-4 text-muted-foreground" />} text="Nenhuma licitação encontrada." />
          )}
        </AccordionRow>
      </div>

      <p className="text-[10px] text-muted-foreground text-center">
        Dados cruzados: BrasilAPI (Receita Federal) + Portal da Transparência (CGU)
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
    <div className={isOpen ? 'bg-muted/30' : ''}>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-muted/40"
      >
        <span className="shrink-0">{icon}</span>
        <span className="text-[13px] font-medium text-foreground flex-1">{label}</span>
        <span className="shrink-0">{value}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="mx-2 mb-2">
          <div className="bg-muted/20 rounded-[6px] p-3">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Empty state ── */

function EmptyDetail({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 py-1">
      {icon}
      <p className="text-xs text-muted-foreground">{text}</p>
    </div>
  );
}

/* ── Section separator ── */

function SectionLabel({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 mb-2.5">
      <span className="text-[10px] font-semibold text-muted-foreground tracking-wide uppercase">{text}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

/* ── Detail sections ── */

function SupplierDetail({ data }: { data: UnifiedCnpjData }) {
  return (
    <div className="space-y-4">
      {data.brasilApi && (
        <div>
          <SectionLabel text="BrasilAPI · Receita Federal" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            {data.brasilApi.razao_social && <Field label="Razão Social" value={data.brasilApi.razao_social} full />}
            {data.brasilApi.nome_fantasia && <Field label="Nome Fantasia" value={data.brasilApi.nome_fantasia} full />}
            {data.brasilApi.descricao_situacao_cadastral && <Field label="Situação" value={data.brasilApi.descricao_situacao_cadastral} />}
            {data.brasilApi.porte && <Field label="Porte" value={data.brasilApi.porte} />}
            {data.brasilApi.cnae_fiscal_descricao && <Field label="Atividade Principal" value={data.brasilApi.cnae_fiscal_descricao} full />}
            {data.brasilApi.natureza_juridica && <Field label="Natureza Jurídica" value={data.brasilApi.natureza_juridica} full />}
            {data.brasilApi.capital_social != null && data.brasilApi.capital_social > 0 && (
              <Field label="Capital Social" value={formatCurrency(data.brasilApi.capital_social)} />
            )}
          </div>
          {(() => {
            const validQsa = (data.brasilApi?.qsa || []).filter(s => s.nome && s.nome.trim() !== '');
            if (validQsa.length === 0) return null;
            return (
              <div className="mt-3">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Quadro Societário</p>
                <div className="flex flex-wrap gap-1.5">
                  {validQsa.slice(0, 6).map((s, i) => (
                    <span key={i} className="inline-flex items-center gap-1 text-[11px] bg-muted/50 border border-border rounded-[4px] px-2 py-1">
                      <span className="font-medium text-foreground">{s.nome}</span>
                      {s.qual && <span className="text-muted-foreground">· {s.qual}</span>}
                    </span>
                  ))}
                  {validQsa.length > 6 && (
                    <span className="text-[10px] text-muted-foreground self-center">+{validQsa.length - 6}</span>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {data.fornecedor && (
        <div>
          <SectionLabel text="CGU · Fornecedor Federal" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            {data.fornecedor.nome && <Field label="Nome" value={data.fornecedor.nome} full />}
            {data.fornecedor.nomeFantasia && <Field label="Fantasia" value={data.fornecedor.nomeFantasia} full />}
            {data.fornecedor.uf && (
              <Field label="UF" value={`${data.fornecedor.uf}${data.fornecedor.municipio ? ` - ${data.fornecedor.municipio}` : ''}`} />
            )}
            {data.fornecedor.naturezaJuridica && <Field label="Natureza Jurídica" value={data.fornecedor.naturezaJuridica} full />}
          </div>
        </div>
      )}

      {!data.brasilApi && !data.fornecedor && (
        <EmptyDetail icon={<Building2 className="h-4 w-4 text-muted-foreground" />} text="Dados cadastrais indisponíveis" />
      )}
    </div>
  );
}

function SanctionsDetail({ data }: { data: UnifiedCnpjData }) {
  return (
    <div className="space-y-2">
      {data.sanctions.ceis.map((s, i) => (
        <SanctionCard key={`ceis-${i}`} type="CEIS" typeColor="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" sanction={s} />
      ))}
      {data.sanctions.cnep.map((s, i) => (
        <SanctionCard key={`cnep-${i}`} type="CNEP" typeColor="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" sanction={s} />
      ))}
      {data.sanctions.cepim.map((s, i) => (
        <div key={`cepim-${i}`} className="rounded-[4px] border border-border bg-card p-2.5">
          <span className="text-[10px] font-bold uppercase bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 px-1.5 py-0.5 rounded-[3px]">CEPIM</span>
          <p className="text-xs text-foreground mt-1.5">{s.orgaoSancionador?.nome || '-'}</p>
        </div>
      ))}
    </div>
  );
}

function SanctionCard({ type, typeColor, sanction }: { type: string; typeColor: string; sanction: any }) {
  return (
    <div className="rounded-[4px] border border-border bg-card p-2.5">
      <div className="flex items-center gap-2 mb-1.5">
        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[3px] ${typeColor}`}>{type}</span>
        <span className="text-[11px] text-muted-foreground">{sanction.tipoSancao?.descricaoResumida || 'Sanção'}</span>
      </div>
      <p className="text-xs text-foreground">{sanction.orgaoSancionador?.nome || '-'}</p>
      <p className="text-[11px] text-muted-foreground mt-1 tabular-nums">
        {formatDate(sanction.dataInicioSancao)} → {formatDate(sanction.dataFimSancao)}
      </p>
    </div>
  );
}

function ContractsDetail({ data }: { data: UnifiedCnpjData }) {
  return (
    <div className="space-y-2">
      {data.contratos.slice(0, 10).map((c, i) => (
        <div key={i} className="rounded-[4px] border border-border bg-card p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-foreground">{c.numero || `Contrato #${i + 1}`}</span>
            <span className="text-xs font-semibold text-blue-600 tabular-nums">{formatCurrency(c.valorInicial)}</span>
          </div>
          <p className="text-[11px] text-muted-foreground line-clamp-2">{c.objeto || '-'}</p>
          <p className="text-[10px] text-muted-foreground mt-1 tabular-nums">
            {c.orgaoSuperior?.nome || c.unidadeGestora?.nome || '-'} · {formatDate(c.dataInicioVigencia)} → {formatDate(c.dataFimVigencia)}
          </p>
        </div>
      ))}
      {data.contratos.length > 10 && (
        <p className="text-[10px] text-muted-foreground text-center">e mais {data.contratos.length - 10} contrato(s)...</p>
      )}
    </div>
  );
}

function BidsDetail({ data }: { data: UnifiedCnpjData }) {
  return (
    <div className="space-y-2">
      {data.licitacoes.slice(0, 10).map((l, i) => (
        <div key={i} className="rounded-[4px] border border-border bg-card p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-foreground">{l.numero || `Licitação #${i + 1}`}</span>
            <span className="text-xs font-semibold text-purple-600 tabular-nums">{formatCurrency(l.valorLicitacao)}</span>
          </div>
          <p className="text-[11px] text-muted-foreground line-clamp-2">{l.objeto || '-'}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-muted-foreground">{l.modalidadeLicitacao?.descricao || '-'}</span>
            {l.situacaoLicitacao?.descricao && (
              <span className="text-[10px] bg-muted/60 border border-border px-1.5 py-0.5 rounded-[3px]">{l.situacaoLicitacao.descricao}</span>
            )}
          </div>
        </div>
      ))}
      {data.licitacoes.length > 10 && (
        <p className="text-[10px] text-muted-foreground text-center">e mais {data.licitacoes.length - 10} licitação(ões)...</p>
      )}
    </div>
  );
}

/* ── Field helper ── */

function Field({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={`flex flex-col gap-0.5 ${full ? 'col-span-2' : ''}`}>
      <span className="text-[10px] font-medium text-muted-foreground">{label}</span>
      <span className="text-[12px] text-foreground leading-snug">{value}</span>
    </div>
  );
}
