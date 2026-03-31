import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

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

export interface CguData {
  cnpj: string;
  hasSanctions: boolean;
  sanctions: {
    ceis: CguSanction[];
    cnep: CguSanction[];
    cepim: CguSanction[];
  };
  contratos: CguContrato[];
  licitacoes: CguLicitacao[];
}

const cguCache = new Map<string, CguData>();

export function useCguLookup() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CguData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lookup = useCallback(async (cnpj: string) => {
    const raw = cnpj.replace(/\D/g, '');
    if (raw.length !== 14) return;

    if (cguCache.has(raw)) {
      setData(cguCache.get(raw)!);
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
        setError('Erro ao consultar dados da CGU');
        console.error('CGU lookup error:', fnError);
      } else if (result) {
        cguCache.set(raw, result as CguData);
        setData(result as CguData);
      }
    } catch (e) {
      setError('Erro de conexão ao consultar CGU');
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
