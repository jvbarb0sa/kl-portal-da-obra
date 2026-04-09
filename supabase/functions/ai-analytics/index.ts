import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { portfolio } = await req.json();

    if (!portfolio || !Array.isArray(portfolio)) {
      return new Response(
        JSON.stringify({ error: "Campo 'portfolio' é obrigatório e deve ser um array." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `Você é um consultor sênior de gestão de obras e projetos de construção civil. Analise o portfólio de projetos abaixo e produza um relatório diagnóstico completo em Português do Brasil.

Estruture sua resposta obrigatoriamente nas seguintes seções usando markdown:

## 🔍 Resumo Executivo
Visão geral do portfólio em 2-3 frases.

## 📊 Diagnóstico por Projeto
Para cada projeto, avalie:
- **IDP (Índice de Desempenho de Prazo)**: se < 1.0, o projeto está atrasado
- **IDC (Índice de Desempenho de Custo)**: se < 1.0, está gastando mais que deveria
- Classifique o risco como 🟢 Baixo, 🟡 Médio ou 🔴 Alto

## ⚠️ Alertas Críticos
Liste projetos com risco alto e explique as causas.

## 💡 Recomendações Prioritárias
3-5 ações concretas e priorizadas para o gestor, com prazo sugerido.

## 📈 Tendências
Identifique padrões gerais: velocidade de progresso, comportamento de custos, eficiência geral.

Seja direto, técnico e acionável. Use emojis para facilitar a leitura. Formate valores monetários em BRL (R$).`;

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
          JSON.stringify({ error: "Créditos de IA esgotados. Adicione créditos no workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(
        JSON.stringify({ error: "Erro no serviço de IA." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content ?? "Não foi possível gerar o diagnóstico.";

    return new Response(
      JSON.stringify({ report: content }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("ai-analytics error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
