const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const CGU_BASE = "https://api.portaldatransparencia.gov.br/api-de-dados";
const BRASIL_API = "https://brasilapi.com.br/api/cnpj/v1";

function normalize(s?: string | null): string {
  return (s || "").trim().toLowerCase().replace(/\s+/g, " ");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    // Validate JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { createClient } = await import(
      "https://esm.sh/@supabase/supabase-js@2.49.1"
    );
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const callerClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Restrict to internal users only
    const callerId = claimsData.claims.sub;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", callerId)
      .eq("role", "internal")
      .maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const CGU_API_KEY = Deno.env.get("CGU_API_KEY");
    if (!CGU_API_KEY) {
      console.error("CGU_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Service unavailable" }),
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cnpj = (body as any)?.cnpj;
    if (!cnpj || typeof cnpj !== "string") {
      return new Response(JSON.stringify({ error: "CNPJ is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const raw = cnpj.replace(/\D/g, "");
    if (raw.length !== 14) {
      return new Response(JSON.stringify({ error: "Invalid CNPJ format" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cguHeaders = {
      "chave-api-dados": CGU_API_KEY,
      Accept: "application/json",
    };

    // Fetch ALL endpoints in parallel
    const [
      brasilApiRes,
      ceisRes,
      cnepRes,
      cepimRes,
      contratosRes,
      licitacoesRes,
      fornecedorRes,
    ] = await Promise.allSettled([
      fetch(`${BRASIL_API}/${raw}`),
      fetch(`${CGU_BASE}/ceis?cnpjSancionado=${raw}&pagina=1`, { headers: cguHeaders }),
      fetch(`${CGU_BASE}/cnep?cnpjSancionado=${raw}&pagina=1`, { headers: cguHeaders }),
      fetch(`${CGU_BASE}/cepim?cnpjCnpjSancionado=${raw}&pagina=1`, { headers: cguHeaders }),
      fetch(`${CGU_BASE}/contratos/cpf-cnpj?cpfCnpj=${raw}&pagina=1`, { headers: cguHeaders }),
      fetch(`${CGU_BASE}/licitacoes?cnpj=${raw}&pagina=1`, { headers: cguHeaders }),
      fetch(`${CGU_BASE}/fornecedores/cnpj/${raw}`, { headers: cguHeaders }),
    ]);

    const parseJson = async (result: PromiseSettledResult<Response>) => {
      if (result.status === "rejected") return { data: null, status: 0 };
      const status = result.value.status;
      if (!result.value.ok) return { data: null, status };
      try {
        return { data: await result.value.json(), status };
      } catch {
        return { data: null, status };
      }
    };

    const parseArray = async (result: PromiseSettledResult<Response>) => {
      const { data } = await parseJson(result);
      return Array.isArray(data) ? data : [];
    };

    // Parse all results
    const brasilApiResult = await parseJson(brasilApiRes);
    const brasilApi = brasilApiResult.data;
    const ceis = await parseArray(ceisRes);
    const cnep = await parseArray(cnepRes);
    const cepim = await parseArray(cepimRes);
    const contratos = await parseArray(contratosRes);
    const licitacoes = await parseArray(licitacoesRes);
    const fornecedorResult = await parseJson(fornecedorRes);
    const fornecedor = fornecedorResult.data;

    // Determine CGU availability reason
    const cguFornecedorStatus = fornecedorRes.status === "fulfilled" ? fornecedorRes.value.status : 0;
    const cguFornecedorReason: string = fornecedor
      ? "available"
      : cguFornecedorStatus === 404
        ? "not_found"
        : cguFornecedorStatus === 0
          ? "network_error"
          : cguFornecedorStatus >= 500
            ? "server_error"
            : "unavailable";

    const brasilApiStatus = brasilApiRes.status === "fulfilled" ? brasilApiRes.value.status : 0;
    const brasilApiReason: string = brasilApi
      ? "available"
      : brasilApiStatus === 404
        ? "not_found"
        : brasilApiStatus === 0
          ? "network_error"
          : "unavailable";

    const hasSanctions = ceis.length > 0 || cnep.length > 0 || cepim.length > 0;

    // Cross-validation between BrasilAPI and CGU fornecedor
    const divergences: string[] = [];
    let validated = false;

    if (brasilApi && fornecedor) {
      const brasilRazao = normalize(brasilApi.razao_social);
      const cguRazao = normalize(fornecedor.nome || fornecedor.razaoSocial);

      if (brasilRazao && cguRazao) {
        if (brasilRazao === cguRazao) {
          validated = true;
        } else {
          divergences.push(
            `Razão social divergente entre fontes`
          );
        }
      }
    }

    return new Response(
      JSON.stringify({
        cnpj: raw,
        brasilApi: brasilApi
          ? {
              razao_social: brasilApi.razao_social || null,
              nome_fantasia: brasilApi.nome_fantasia || null,
              cnpj: brasilApi.cnpj || raw,
              descricao_situacao_cadastral: brasilApi.descricao_situacao_cadastral || null,
              data_inicio_atividade: brasilApi.data_inicio_atividade || null,
              porte: brasilApi.porte || null,
              cnae_fiscal_descricao: brasilApi.cnae_fiscal_descricao || null,
              natureza_juridica: brasilApi.natureza_juridica || null,
              logradouro: brasilApi.logradouro || null,
              numero: brasilApi.numero || null,
              complemento: brasilApi.complemento || null,
              bairro: brasilApi.bairro || null,
              municipio: brasilApi.municipio || null,
              uf: brasilApi.uf || null,
              cep: brasilApi.cep || null,
              email: brasilApi.email || null,
              ddd_telefone_1: brasilApi.ddd_telefone_1 || null,
              capital_social: brasilApi.capital_social || null,
              qsa: brasilApi.qsa || [],
            }
          : null,
        fornecedor: fornecedor
          ? {
              nome: fornecedor.nome || fornecedor.razaoSocial || null,
              nomeFantasia: fornecedor.nomeFantasia || null,
              cnpjFormatado: fornecedor.cnpjFormatado || null,
              dataAbertura: fornecedor.dataAbertura || null,
              naturezaJuridica: fornecedor.naturezaJuridica || null,
              atividadePrincipal: fornecedor.atividadePrincipal || null,
              uf: fornecedor.uf || null,
              municipio: fornecedor.municipio || null,
            }
          : null,
        hasSanctions,
        sanctions: { ceis, cnep, cepim },
        contratos,
        licitacoes,
        crossValidation: {
          validated,
          divergences,
          brasilApiAvailable: !!brasilApi,
          cguFornecedorAvailable: !!fornecedor,
          cguFornecedorReason,
          brasilApiReason,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    console.error("cgu-lookup error:", e);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
