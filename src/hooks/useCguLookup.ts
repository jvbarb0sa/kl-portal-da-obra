import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

/* ─── BrasilAPI cadastral data ─── */
export interface BrasilApiData {
  razao_social: string | null;
  nome_fantasia: string | null;
  cnpj: string;
  descricao_situacao_cadastral: string | null;
  data_inicio_atividade: string | null;
  porte: string | null;
  cnae_fiscal_descricao: string | null;
  natureza_juridica: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  municipio: string | null;
  uf: string | null;
  cep: string | null;
  email: string | null;
  ddd_telefone_1: string | null;
  capital_social: number | null;
  qsa: Array<{ nome?: string; qual?: string }>;
}

/* ─── CGU supplier (fornecedor federal) ─── */
export interface CguFornecedor {
  nome: string | null;
  nomeFantasia: string | null;
  cnpjFormatado: string | null;
  dataAbertura: string | null;
  naturezaJuridica: string | null;
  atividadePrincipal: string | null;
  uf: string | null;
  municipio: string | null;
}

/* ─── Sanctions ─── */
export interface CguSanction {
  id?: number;
  dataInicioSancao?: string;
  dataFimSancao?: string;
  orgaoSancionador?: { nome?: string };
  tipoSancao?: { descricaoResumida?: string };
  fonteSancao?: string;
  textoPublicacao?: string;
  sancionado?: { nome?: string; cnpjFormatado?: string };
}

export interface CguContrato {
  id?: number;
  numero?: string;
  objeto?: string;
  valorInicial?: number;
  dataInicioVigencia?: string;
  dataFimVigencia?: string;
  orgaoSuperior?: { nome?: string };
  unidadeGestora?: { nome?: string };
  fornecedor?: { nome?: string };
}

export interface CguLicitacao {
  id?: number;
  numero?: string;
  objeto?: string;
  valorLicitacao?: number;
  dataAbertura?: string;
  modalidadeLicitacao?: { descricao?: string };
  orgaoSuperior?: { nome?: string };
  situacaoLicitacao?: { descricao?: string };
}

/* ─── Cross-validation ─── */
export interface CrossValidation {
  validated: boolean;
  divergences: string[];
  brasilApiAvailable: boolean;
  cguFornecedorAvailable: boolean;
  cguFornecedorReason?: 'available' | 'not_found' | 'network_error' | 'server_error' | 'unavailable';
  brasilApiReason?: 'available' | 'not_found' | 'network_error' | 'unavailable';
}

/* ─── Unified response ─── */
export interface UnifiedCnpjData {
  cnpj: string;
  brasilApi: BrasilApiData | null;
  fornecedor: CguFornecedor | null;
  hasSanctions: boolean;
  sanctions: {
    ceis: CguSanction[];
    cnep: CguSanction[];
    cepim: CguSanction[];
  };
  contratos: CguContrato[];
  licitacoes: CguLicitacao[];
  crossValidation: CrossValidation;
}

const cache = new Map<string, UnifiedCnpjData>();

export function useCguLookup() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<UnifiedCnpjData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lookup = useCallback(async (cnpj: string) => {
    const raw = cnpj.replace(/\D/g, '');
    if (raw.length !== 14) return;

    if (cache.has(raw)) {
      setData(cache.get(raw)!);
      return;
    }

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const { data: result, error: fnError } = await supabase.functions.invoke('cgu-lookup', {
        body: { cnpj: raw },
      });

      if (fnError) {
        setError('Erro ao consultar dados da empresa');
        console.error('CGU lookup error:', fnError);
      } else if (result) {
        cache.set(raw, result as UnifiedCnpjData);
        setData(result as UnifiedCnpjData);
      }
    } catch (e) {
      setError('Erro de conexão ao consultar dados');
      console.error('CGU lookup error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { lookup, data, loading, error, reset };
}
