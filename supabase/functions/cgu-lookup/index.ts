import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CGU_BASE = "https://api.portaldatransparencia.gov.br/api-de-dados";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Validate JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const CGU_API_KEY = Deno.env.get("CGU_API_KEY");
    if (!CGU_API_KEY) {
      return new Response(JSON.stringify({ error: "CGU_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { cnpj } = await req.json();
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

    const headers = { "chave-api-dados": CGU_API_KEY, Accept: "application/json" };

    // Fetch all endpoints in parallel
    const [ceisRes, cnepRes, cepimRes, contratosRes, licitacoesRes] = await Promise.allSettled([
      fetch(`${CGU_BASE}/ceis?cnpjSancionado=${raw}&pagina=1`, { headers }),
      fetch(`${CGU_BASE}/cnep?cnpjSancionado=${raw}&pagina=1`, { headers }),
      fetch(`${CGU_BASE}/cepim?cnpjCnpjSancionado=${raw}&pagina=1`, { headers }),
      fetch(`${CGU_BASE}/contratos/cpf-cnpj?cpfCnpj=${raw}&pagina=1`, { headers }),
      fetch(`${CGU_BASE}/licitacoes?cnpj=${raw}&pagina=1`, { headers }),
    ]);

    const parseResult = async (result: PromiseSettledResult<Response>) => {
      if (result.status === "rejected") return [];
      if (!result.value.ok) return [];
      try {
        return await result.value.json();
      } catch {
        return [];
      }
    };

    const ceis = await parseResult(ceisRes);
    const cnep = await parseResult(cnepRes);
    const cepim = await parseResult(cepimRes);
    const contratos = await parseResult(contratosRes);
    const licitacoes = await parseResult(licitacoesRes);

    const hasSanctions = (Array.isArray(ceis) && ceis.length > 0) ||
      (Array.isArray(cnep) && cnep.length > 0) ||
      (Array.isArray(cepim) && cepim.length > 0);

    return new Response(
      JSON.stringify({
        cnpj: raw,
        hasSanctions,
        sanctions: {
          ceis: Array.isArray(ceis) ? ceis : [],
          cnep: Array.isArray(cnep) ? cnep : [],
          cepim: Array.isArray(cepim) ? cepim : [],
        },
        contratos: Array.isArray(contratos) ? contratos : [],
        licitacoes: Array.isArray(licitacoes) ? licitacoes : [],
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    console.error("cgu-lookup error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
