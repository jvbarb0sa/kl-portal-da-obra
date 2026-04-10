import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    // --- Auth: verify JWT ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const callerId = claimsData.claims.sub;

    // --- Authorization: only internal users ---
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", callerId)
      .eq("role", "internal")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden: internal role required" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- Input validation ---
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { portfolio } = body as any;

    if (!portfolio || !Array.isArray(portfolio) || portfolio.length === 0 || portfolio.length > 50) {
      return new Response(
        JSON.stringify({ error: "Campo 'portfolio' é obrigatório (array, 1-50 itens)." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Serviço de IA indisponível." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `Você é um consultor sênior de gestão de obras e projetos de construção civil. Analise o portfólio de projetos abaixo e produza um diagnóstico estruturado completo em Português do Brasil.

Regras de análise:
- IDP (Índice de Desempenho de Prazo): se < 1.0, o projeto está atrasado. Se >= 1.0, está adiantado ou no prazo.
- IDC (Índice de Desempenho de Custo): se < 1.0, está gastando mais que deveria. Se >= 1.0, está eficiente.
- Classifique o risco: "baixo" se IDP >= 1.0 e IDC >= 1.0, "medio" se algum está entre 0.85-1.0, "alto" se algum < 0.85.
- Para idpStatus: "adiantado" se IDP >= 1.05, "no_prazo" se IDP entre 0.95-1.05, "atrasado" se IDP < 0.95.
- Para idcStatus: "eficiente" se IDC >= 1.05, "no_limite" se IDC entre 0.95-1.05, "ineficiente" se IDC < 0.95.

Seja direto, técnico e acionável. Formate valores monetários em BRL (R$). Use a tool "diagnostico_portfolio" para retornar os dados estruturados.`;

    const userContent = `Dados do portfólio (JSON):\n\n\`\`\`json\n${JSON.stringify(portfolio, null, 2)}\n\`\`\``;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "diagnostico_portfolio",
              description: "Retorna o diagnóstico completo do portfólio de projetos com análise estruturada.",
              parameters: {
                type: "object",
                properties: {
                  resumoExecutivo: {
                    type: "string",
                    description: "Resumo executivo do portfólio em 2-4 frases diretas."
                  },
                  projetos: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        nome: { type: "string" },
                        idp: { type: "number", description: "IDP calculado" },
                        idpStatus: { type: "string", enum: ["adiantado", "no_prazo", "atrasado"] },
                        idc: { type: "number", description: "IDC calculado" },
                        idcStatus: { type: "string", enum: ["eficiente", "no_limite", "ineficiente"] },
                        risco: { type: "string", enum: ["baixo", "medio", "alto"] },
                        analise: { type: "string", description: "Análise curta do projeto em 1-2 frases" },
                        progressoFisico: { type: "string", description: "Ex: 45%" },
                        orcamentoConsumido: { type: "string", description: "Ex: 62%" }
                      },
                      required: ["nome", "idp", "idpStatus", "idc", "idcStatus", "risco", "analise", "progressoFisico", "orcamentoConsumido"],
                      additionalProperties: false
                    }
                  },
                  alertasCriticos: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        titulo: { type: "string", description: "Título curto do alerta" },
                        descricao: { type: "string", description: "Descrição do alerta com contexto" },
                        projeto: { type: "string", description: "Nome do projeto relacionado" }
                      },
                      required: ["titulo", "descricao", "projeto"],
                      additionalProperties: false
                    }
                  },
                  recomendacoes: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        acao: { type: "string", description: "Ação concreta e acionável" },
                        prazo: { type: "string", description: "Prazo sugerido, ex: 'Esta semana', '15 dias', 'Imediato'" },
                        prioridade: { type: "string", enum: ["alta", "media", "baixa"] }
                      },
                      required: ["acao", "prazo", "prioridade"],
                      additionalProperties: false
                    }
                  },
                  tendencias: {
                    type: "string",
                    description: "Análise de tendências gerais do portfólio em 2-3 frases."
                  }
                },
                required: ["resumoExecutivo", "projetos", "alertasCriticos", "recomendacoes", "tendencias"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "diagnostico_portfolio" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de requisições excedido. Tente novamente em alguns minutos." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos de IA esgotados." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      console.error("AI gateway error:", response.status);
      return new Response(
        JSON.stringify({ error: "Erro no serviço de IA." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    
    // Extract tool call arguments
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall || toolCall.function.name !== "diagnostico_portfolio") {
      console.error("Unexpected response structure from AI");
      return new Response(
        JSON.stringify({ error: "Resposta inesperada da IA." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const diagnostico = JSON.parse(toolCall.function.arguments);

    return new Response(
      JSON.stringify({ diagnostico }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("ai-analytics error:", e);
    return new Response(
      JSON.stringify({ error: "Erro interno do servidor." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
